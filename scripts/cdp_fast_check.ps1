param(
  [string]$Url = "http://localhost:3000",
  [string]$OutDir = "audit",
  [int]$NavTimeoutMs = 15000,
  [int]$IdleMaxMs = 2000,
  [int]$WallMaxMs = 8000,
  [int]$BootRetryMs = 2000,
  [int]$BootMaxMs = 30000,
  [int]$MaxRequests = 120
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Find-ChromePath {
  $candidates = @(
    "$env:PROGRAMFILES\Google\Chrome\Application\chrome.exe",
    "$env:PROGRAMFILES(x86)\Google\Chrome\Application\chrome.exe",
    "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
    "$env:PROGRAMFILES\Microsoft\Edge\Application\msedge.exe",
    "$env:PROGRAMFILES(x86)\Microsoft\Edge\Application\msedge.exe"
  )
  foreach ($p in $candidates) { if (Test-Path $p) { return $p } }
  throw "Chrome/Edge executable not found. Please install Chrome or Edge."
}

function Invoke-CDPRequest {
  param(
    [System.Net.WebSockets.ClientWebSocket]$Socket,
    [hashtable]$Message,
    [int]$TimeoutMs = 15000
  )
  $id = [System.Threading.Interlocked]::Increment([ref]$script:MsgId)
  $Message.id = $id
  $json = ($Message | ConvertTo-Json -Depth 10 -Compress)
  $buffer = [System.Text.Encoding]::UTF8.GetBytes($json)
  $seg = New-Object ArraySegment[byte] -ArgumentList (, $buffer)
  $null = $Socket.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, [Threading.CancellationToken]::None).GetAwaiter().GetResult()
  $deadline = [DateTimeOffset]::Now.AddMilliseconds($TimeoutMs)
  while ($true) {
    if ($Socket.State -ne 'Open') { throw "WebSocket closed while waiting for response to id=$id" }
    $resp = Receive-WSMessage -Socket $Socket -TimeoutMs ([int][Math]::Max(1, ($deadline - [DateTimeOffset]::Now).TotalMilliseconds))
    if ($null -eq $resp) { throw "Timeout waiting for CDP response id=$id" }
    $obj = $resp | ConvertFrom-Json -Depth 10
    if ($obj.id -eq $id) { return $obj }
    else { Process-CDPEvent $obj }
  }
}

function Receive-WSMessage {
  param(
    [System.Net.WebSockets.ClientWebSocket]$Socket,
    [int]$TimeoutMs = 2000
  )
  $cts = New-Object System.Threading.CancellationTokenSource
  $cts.CancelAfter([int]$TimeoutMs)
  $buf = New-Object byte[] 65536
  $sb = New-Object System.Text.StringBuilder
  while ($true) {
    $segment = New-Object ArraySegment[byte] -ArgumentList (, $buf)
    try {
      $res = $Socket.ReceiveAsync($segment, $cts.Token).GetAwaiter().GetResult()
    } catch [System.OperationCanceledException] {
      return $null
    }
    if ($res.MessageType -eq [System.Net.WebSockets.WebSocketMessageType]::Close) { return $null }
    $sb.Append([System.Text.Encoding]::UTF8.GetString($buf, 0, $res.Count)) | Out-Null
    if ($res.EndOfMessage) { break }
  }
  return $sb.ToString()
}

$script:Requests = @{}
$script:Finished = @{}
$script:Console = New-Object System.Collections.ArrayList
$script:LastActivity = [DateTimeOffset]::Now
$script:FirstRespAt = $null
$script:InFlight = 0
$script:MsgId = 0

function Process-CDPEvent {
  param($evt)
  if ($null -eq $evt) { return }
  $method = $evt.method
  $p = $evt.params
  if ($method -eq 'Network.requestWillBeSent') {
    $script:LastActivity = [DateTimeOffset]::Now
    $script:InFlight++
    $script:Requests[$p.requestId] = [ordered]@{
      url = $p.request.url
      type = $p.type
      size = 0
      status = $null
    }
  } elseif ($method -eq 'Network.responseReceived') {
    $script:LastActivity = [DateTimeOffset]::Now
    if (-not $script:FirstRespAt) { $script:FirstRespAt = [DateTimeOffset]::Now }
    $rec = $script:Requests[$p.requestId]
    if ($rec) {
      $rec.status = $p.response.status
      $rec.type = $p.type
      $script:Requests[$p.requestId] = $rec
    }
  } elseif ($method -eq 'Network.loadingFinished') {
    $script:LastActivity = [DateTimeOffset]::Now
    $len = 0
    if ($p.PSObject.Properties['encodedDataLength']) { $len = [int64]$p.encodedDataLength }
    $rec = $script:Requests[$p.requestId]
    if ($rec) {
      $rec.size = $len
      $script:Finished[$p.requestId] = $rec
    }
    if ($script:InFlight -gt 0) { $script:InFlight-- }
  } elseif ($method -eq 'Network.loadingFailed') {
    $script:LastActivity = [DateTimeOffset]::Now
    if ($script:InFlight -gt 0) { $script:InFlight-- }
  } elseif ($method -eq 'Runtime.consoleAPICalled') {
    $level = $p.type
    if ($level -in @('warning','error')) {
      $txt = ($p.args | ForEach-Object { $_.value }) -join ' '
      if ($txt -and $script:Console.Count -lt 5) {
        [void]$script:Console.Add("$($level): $txt")
      }
    }
  } elseif ($method -eq 'Log.entryAdded') {
    $entry = $p.entry
    if ($entry.level -in @('warning','error')) {
      if ($script:Console.Count -lt 5) { [void]$script:Console.Add("$($entry.level): $($entry.text)") }
    }
  }
}

function Wait-NetworkIdle {
  param(
    [System.Net.WebSockets.ClientWebSocket]$Socket,
    [int]$IdleMs,
    [int]$WallMs,
    [int]$MaxReq
  )
  $start = [DateTimeOffset]::Now
  while ($true) {
    if ($script:Finished.Count -ge $MaxReq) { break }
    $now = [DateTimeOffset]::Now
    $idleFor = ($now - $script:LastActivity).TotalMilliseconds
    $wallFor = ($now - $start).TotalMilliseconds
    if ($idleFor -ge $IdleMs) { break }
    if ($wallFor -ge $WallMs) { break }
    $msg = Receive-WSMessage -Socket $Socket -TimeoutMs 250
    if ($msg) { Process-CDPEvent ($msg | ConvertFrom-Json -Depth 10) }
  }
}

function New-DevToolsClient {
  param([int]$Port)
  $json = (Invoke-WebRequest -UseBasicParsing -Method Put -Uri "http://127.0.0.1:$Port/json/new")
  $info = $json.Content | ConvertFrom-Json
  $wsUrl = $info.webSocketDebuggerUrl
  $socket = [System.Net.WebSockets.ClientWebSocket]::new()
  $socket.Options.KeepAliveInterval = [TimeSpan]::FromSeconds(5)
  $uri = [Uri]$wsUrl
  $socket.ConnectAsync($uri, [Threading.CancellationToken]::None).GetAwaiter().GetResult()
  return $socket
}

# Ensure output dir
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

# Find Chrome/Edge
$chrome = Find-ChromePath

# Start Chrome headless
$port = 9222
$tmpProfile = Join-Path $env:TEMP ("cdp_audit_" + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $tmpProfile | Out-Null

$args = @(
  "--headless=new",
  "--remote-debugging-port=$port",
  "--user-data-dir=$tmpProfile",
  "--no-first-run",
  "--no-default-browser-check",
  "--disable-background-networking",
  "--disable-default-apps",
  "--disable-extensions",
  "--disable-popup-blocking",
  "--disable-sync",
  "--metrics-recording-only",
  "--hide-scrollbars",
  "--mute-audio",
  "about:blank"
)

$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = $chrome
$psi.Arguments = ($args -join ' ')
$psi.RedirectStandardError = $true
$psi.RedirectStandardOutput = $true
$psi.UseShellExecute = $false
$psi.CreateNoWindow = $true
$proc = [System.Diagnostics.Process]::Start($psi)

# Wait for DevTools
$readyDeadline = [DateTimeOffset]::Now.AddSeconds(10)
while ([DateTimeOffset]::Now -lt $readyDeadline) {
  try {
    $ver = Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$port/json/version" -TimeoutSec 2
    if ($ver.StatusCode -eq 200) { break }
  } catch {}
  Start-Sleep -Milliseconds 200
}

# Connect to CDP
$socket = New-DevToolsClient -Port $port

# Enable domains and configure
[void](Invoke-CDPRequest -Socket $socket -Message @{ method='Network.enable'; params=@{} } -TimeoutMs 5000)
[void](Invoke-CDPRequest -Socket $socket -Message @{ method='Page.enable'; params=@{} } -TimeoutMs 5000)
[void](Invoke-CDPRequest -Socket $socket -Message @{ method='Runtime.enable'; params=@{} } -TimeoutMs 5000)
[void](Invoke-CDPRequest -Socket $socket -Message @{ method='Log.enable'; params=@{} } -TimeoutMs 5000)

# Block analytics/vendor URLs
$block = @('*analytics*','*tagmanager*','*doubleclick*','*pixel*','*sentry*','*hotjar*','*intercom*','*segment*')
[void](Invoke-CDPRequest -Socket $socket -Message @{ method='Network.setBlockedURLs'; params=@{ urls = $block } } -TimeoutMs 5000)

# Set viewport 1280x800
[void](Invoke-CDPRequest -Socket $socket -Message @{ method='Emulation.setDeviceMetricsOverride'; params=@{ width=1280; height=800; deviceScaleFactor=1; mobile=$false } } -TimeoutMs 5000)

# Boot-wait + navigate with retry
$navOk = $false
$bootStart = [DateTimeOffset]::Now
do {
  try {
    $nav = Invoke-CDPRequest -Socket $socket -TimeoutMs $NavTimeoutMs -Message @{ method='Page.navigate'; params=@{ url=$Url; transitionType='typed' } }
    if ($nav.error -or $nav.result.errorText) {
      Start-Sleep -Milliseconds $BootRetryMs
    } else {
      $navOk = $true
    }
  } catch {
    Start-Sleep -Milliseconds $BootRetryMs
  }
} while (-not $navOk -and ([DateTimeOffset]::Now - $bootStart).TotalMilliseconds -lt $BootMaxMs)

# Drain initial events
Wait-NetworkIdle -Socket $socket -IdleMs $IdleMaxMs -WallMs $WallMaxMs -MaxReq $MaxRequests

# Full-page screenshot
$metrics = Invoke-CDPRequest -Socket $socket -TimeoutMs 5000 -Message @{ method='Page.getLayoutMetrics'; params=@{} }
$contentSize = $metrics.result.contentSize
$shotH = [int][Math]::Min([Math]::Ceiling($contentSize.height), 16000)
[void](Invoke-CDPRequest -Socket $socket -Message @{ method='Emulation.setDeviceMetricsOverride'; params=@{ width=1280; height=$shotH; deviceScaleFactor=1; mobile=$false } } -TimeoutMs 5000)
$shot = Invoke-CDPRequest -Socket $socket -TimeoutMs 10000 -Message @{ method='Page.captureScreenshot'; params=@{ format='png'; fromSurface=$true; captureBeyondViewport=$true } }
$b64 = $shot.result.data
$outPng = Join-Path $OutDir 'screenshot.png'
[IO.File]::WriteAllBytes($outPng, [Convert]::FromBase64String($b64))

# Build results
$items = @()
foreach ($kv in $script:Finished.GetEnumerator()) {
  $r = $kv.Value
  if ($r -and $r.url -and $r.size -ge 0 -and ($r.type -ne 'WebSocket') -and ($r.type -ne 'EventSource')) {
    $items += [pscustomobject]@{ url = $r.url; type=$r.type; size=$r.size; status=$r.status }
  }
}
$top = $items | Sort-Object -Property size -Descending | Select-Object -First 10

# Output textual report
Write-Output "=== Screenshot ==="
Write-Output $outPng
Write-Output "=== Top 10 Requests by Transfer Size ==="
foreach ($t in $top) {
  $tType = if ($t.type) { $t.type } else { '' }
  Write-Output ("{0,8}  {1}  {2}" -f $t.size, $tType, $t.url)
}
Write-Output "=== Console (errors/warnings, up to 5) ==="
foreach ($c in $script:Console) { Write-Output ("- " + $c) }

# Cleanup: best effort close
try { $socket.Dispose() } catch {}
try { if (-not $proc.HasExited) { $proc.Kill() } } catch {}
try { Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $tmpProfile } catch {}
