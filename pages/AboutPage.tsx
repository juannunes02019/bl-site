import React, { useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import AnimatedText from '../components/AnimatedText';
import ScrollReveal from '../components/ScrollReveal';
import Button from '../components/Button';
import { teamMembers } from '../data/team';
import { faqs } from '../data/faqs';

const AboutPage: React.FC = () => {
  const [activeChip, setActiveChip] = useState('All'); // visual only

  return (
    <div className="pt-32">
      {/* Hero */}
      <section className="text-center pb-24 md:pb-32">
        <div className="max-w-4xl mx-auto px-6 md:px-10">
          <h1 className="font-display text-5xl md:text-8xl font-medium tracking-tighter leading-none">
            <AnimatedText text="a b o u t u s" el="span" className="block" />
          </h1>
          <ScrollReveal delay={0.3}>
            <p className="mt-6 text-lg text-text-active/80 max-w-[70ch] mx-auto leading-7">
              We are a collective of engineers, designers, and strategists passionate about building the future of software development.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.4} className="mt-8">
            <Button to="/contact">Join Us</Button>
          </ScrollReveal>
        </div>
      </section>

      {/* Section 1: Our Mission */}
      <section className="pb-24 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid md:grid-cols-2 gap-12 items-start">
          <div>
            <ScrollReveal>
              <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter mb-4">We are Whiteweaver</h2>
              <div className="text-text-active/80 space-y-4 leading-7 max-w-[70ch]">
                <p>Our studio was founded on a simple premise: software development could be faster, smarter, and more aligned with business goals. We saw the potential of AI not as a replacement for human creativity, but as a powerful tool to augment it.</p>
                <p>By building an automated pipeline of specialized AI agents, we've eliminated the friction and delays that plague traditional development, allowing us to focus on what truly matters: solving complex problems and delivering exceptional products.</p>
                <p>We are a collective of engineers, designers, and strategists passionate about building the future of software development.</p>
              </div>
            </ScrollReveal>
          </div>
          <div>
            {/* Stats stack styled like the reference (compact to match left height) */}
            <div className="space-y-3 max-w-sm ml-auto">
              {[
                { value: '98%', label: 'Client Satisfaction' },
                { value: '5x', label: 'Faster Delivery' },
                { value: '50+', label: 'Projects Completed' },
                { value: '24/7', label: 'Support Available' },
              ].map((s, i) => (
                <ScrollReveal key={s.label} delay={i * 0.05}>
                  <div className="rounded-xl bg-button-bg text-center py-4 md:py-5 px-4">
                    <div className="font-display text-4xl md:text-5xl font-medium">{s.value}</div>
                    <div className="mt-0.5 text-xs md:text-sm text-text-active/80">{s.label}</div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Our Core Values */}
      <section className="py-32 md:py-40">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <ScrollReveal className="mb-12 text-center">
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">Our Core Values</h2>
            <p className="text-text-active/80 max-w-[70ch] leading-7 mx-auto">The principles that guide our work every day.</p>
          </ScrollReveal>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
            {[
              { key: 'velocity', title: 'Velocity', body: 'Deliver rapidly without sacrificing quality. We optimize for impact and clarity.' },
              { key: 'ownership', title: 'Ownership', body: 'Treat problems as our own. We are accountable from idea to handover.' },
              { key: 'craft', title: 'Craftsmanship', body: 'Build with care, precision, and empathy for users and maintainers.' },
              { key: 'transparency', title: 'Transparency', body: 'Communicate clearly. Share progress, tradeoffs, and decisions in the open.' }
            ].map((v) => (
              <ScrollReveal key={v.key}>
                <div className="text-center">
                  <div className="mx-auto mb-3 flex items-center justify-center w-12 h-12 rounded-full bg-button-bg border border-line text-text-active/80">
                    {v.key === 'velocity' && (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 3L4 14h7l-1 7 9-11h-7z"/></svg>
                    )}
                    {v.key === 'ownership' && (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6v6l4 2"/><circle cx="12" cy="12" r="9"/></svg>
                    )}
                    {v.key === 'craft' && (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 7h6l2 3h10M7 7l3 10m-3-10l-4 9m7 1h9"/></svg>
                    )}
                    {v.key === 'transparency' && (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h8M12 8v8"/></svg>
                    )}
                  </div>
                  <h3 className="font-semibold">{v.title}</h3>
                  <div className="mt-2 text-text-active/80 leading-7 text-sm mx-auto max-w-[42ch]">{v.body}</div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: How We Started (timeline) */}
      <section className="py-32 md:py-40">
        <div className="max-w-5xl mx-auto px-6 md:px-10">
          <ScrollReveal className="mb-8">
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">How We Started</h2>
          </ScrollReveal>
          <div className="relative pl-8">
            <div className="absolute left-3 top-0 bottom-0 w-px bg-line" aria-hidden="true"></div>
            {[
              { year: '2022', text: 'Our studio was founded on a simple premise: software development could be faster, smarter, and more aligned with business goals.' },
              { year: '2023', text: 'We built an automated pipeline of specialized AI agents and eliminated friction and delays in traditional development.' },
              { year: '2024', text: 'We focused on solving complex problems and delivering exceptional products with expert oversight and AI acceleration.' },
            ].map((n, i) => (
              <ScrollReveal key={n.year} delay={i * 0.06}>
                <div className="grid md:grid-cols-[80px_1fr] gap-4 items-start mb-8">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-12 h-6 rounded-full bg-text-active/10 text-xs font-medium border border-line">{n.year}</span>
                    <span className="w-2 h-2 rounded-full bg-text-active/60"></span>
                  </div>
                  <p className="text-text-active/80 leading-7 max-w-[70ch]"><strong>{n.year}</strong> {n.text}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Meet the Team */}
      <section className="py-32 md:py-40">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <ScrollReveal className="mb-6 text-center">
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">Meet the Team</h2>
            <p className="text-text-active/80">Expert engineers and AI specialists dedicated to your success.</p>
          </ScrollReveal>
          {/* Visual-only filter chips */}
          <div className="flex justify-center gap-2 md:gap-3 mb-10 flex-wrap">
            {['All','Leadership','Engineering','AI Specialists','Strategy'].map(ch => (
              <button key={ch} onClick={() => setActiveChip(ch)} className={`px-4 py-2 rounded-full text-sm transition-colors ${activeChip===ch ? 'bg-button-bg-hover text-text-active' : 'bg-button-bg text-text-active/70'}`}>{ch}</button>
            ))}
          </div>
          <LayoutGroup>
            <motion.div layout className="grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-10">
              <AnimatePresence>
                {[
                  { name: 'architect', role: 'specification agent', src: `${import.meta.env.BASE_URL}agents/architect.png` },
                  { name: 'cashier', role: 'payments agent', src: `${import.meta.env.BASE_URL}agents/cashier.png` },
                  { name: 'conveyor', role: 'CI-CD agent', src: `${import.meta.env.BASE_URL}agents/conveyor.png` },
                  { name: 'foundry', role: 'backend / API agent', src: `${import.meta.env.BASE_URL}agents/foundry.png` },
                  { name: 'gatekeeper', role: 'auth / roles agent', src: `${import.meta.env.BASE_URL}agents/gatekeeper.png` },
                  { name: 'ledger', role: 'database agent', src: `${import.meta.env.BASE_URL}agents/ledger.png` },
                  { name: 'lighthouse', role: 'SEO / AEO agent', src: `${import.meta.env.BASE_URL}agents/lighthouse.png` },
                  { name: 'scout', role: 'research agent', src: `${import.meta.env.BASE_URL}agents/scout.png` },
                  { name: 'smith', role: 'front‑end agent', src: `${import.meta.env.BASE_URL}agents/smith.png` },
                  { name: 'stylist', role: 'UI/UX agent', src: `${import.meta.env.BASE_URL}agents/stylist.png` },
                ].map(member => (
                  <motion.div key={member.name} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.22,1,0.36,1] as const }} className="text-center">
                    <div className="rounded-xl p-1 bg-white/60 border border-line shadow-sm inline-block w-full">
                      <img src={member.src} alt={`${member.name} - ${member.role}`} className="w-full aspect-square object-cover rounded-lg border border-line" />
                    </div>
                    <p className="font-medium mt-3 capitalize">{member.name}</p>
                    <p className="text-sm text-text-active/70">{member.role}</p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </LayoutGroup>
        </div>
      </section>

      {/* Section 5: Why Companies Choose WHITEWEAVER */}
      <section className="pb-24 md:pb-32">
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <ScrollReveal className="text-center mb-8">
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">Why Companies Choose WHITEWEAVER</h2>
          </ScrollReveal>
          <div className="grid md:grid-cols-2 gap-10">
            {[
              { n:'01', t:'Proven Methodology', b:'A clear, repeatable pipeline that combines AI acceleration with expert engineering oversight.' },
              { n:'02', t:'Expert Team', b:'Multi‑disciplinary specialists in engineering, AI, and product who own outcomes—not just tasks.' },
              { n:'03', t:'Speed & Quality', b:'AI‑accelerated delivery without compromising production‑ready code, performance, or maintainability.' },
              { n:'04', t:'Full Ownership', b:'You retain complete code ownership and receive documentation and handover for smooth operation.' },
            ].map((r) => (
              <ScrollReveal key={r.n}>
                <div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-text-active/10 text-xs font-medium border border-line">{r.n}</span>
                    <h3 className="font-medium">{r.t}</h3>
                  </div>
                  <p className="mt-2 text-text-active/80 leading-7 max-w-[65ch]">{r.b}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="pb-24 md:pb-32">
        <div className="max-w-4xl mx-auto px-6 md:px-10 text-center">
          <ScrollReveal>
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">Let’s build together</h2>
            <p className="mt-4 text-text-active/80 leading-7">We combine expert engineering with AI automation to deliver production‑ready results—fast.</p>
          </ScrollReveal>
          <ScrollReveal delay={0.05} className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button to="/contact">Start Your Project</Button>
            <Button to="/projects" variant="secondary">See Our Work</Button>
          </ScrollReveal>
        </div>
      </section>

      {/* Mini‑FAQ */}
      <section className="pb-24 md:pb-32">
        <div className="max-w-4xl mx-auto px-6 md:px-10">
          <ScrollReveal className="mb-4"><h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">FAQ</h2></ScrollReveal>
          <div className="divide-y divide-line">
            {faqs.slice(0,4).map((f, i) => (
              <details key={i} className="py-3">
                <summary className="cursor-pointer select-none text-text-active/90">{f.question}</summary>
                <p className="mt-2 text-text-active/80 leading-7">{f.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
