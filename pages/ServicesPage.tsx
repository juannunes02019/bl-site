import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import AnimatedText from '../components/AnimatedText';
import ScrollReveal from '../components/ScrollReveal';
import Button from '../components/Button';

const ServiceIcon: React.FC<{ name: 'web' | 'ai' | 'integrations' | 'strategy'; className?: string }> = ({ name, className }) => {
  const common = 'w-6 h-6 text-text-active/80 drop-shadow';
  if (name === 'web') {
    return (<svg className={`${common} ${className ?? ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 5h18M3 12h18M7 19h10"/></svg>);
  }
  if (name === 'ai') {
    return (<svg className={`${common} ${className ?? ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 3v3M12 18v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M3 12h3M18 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12M9 12a3 3 0 106 0 3 3 0 10-6 0z"/></svg>);
  }
  if (name === 'integrations') {
    return (<svg className={`${common} ${className ?? ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10 6h4v4h-4zM4 14h4v4H4zM16 14h4v4h-4zM8 16h8"/></svg>);
  }
  return (<svg className={`${common} ${className ?? ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 19h16M7 19V7l5-3 5 3v12"/></svg>);
};

const cardBase = 'bg-button-bg border border-line rounded-xl p-6 md:p-8 hover:-translate-y-0.5 transition-transform';

const ServicesPage: React.FC = () => {
  return (
    <div className="pt-32">
      {/* Hero */}
      <section className="text-center pb-24 md:pb-32">
        <div className="max-w-4xl mx-auto px-6 md:px-10">
          <h1 className="font-display text-5xl md:text-8xl font-medium tracking-tighter leading-none">
            <AnimatedText text="Our Services" el="span" className="block" />
          </h1>
          <ScrollReveal delay={0.3}>
            <p className="mt-6 text-lg text-text-active/80 max-w-[70ch] mx-auto leading-7">
              We combine expert engineering with cutting-edge AI automation to deliver exceptional software at unprecedented speed. Our proven methodology ensures consistent, production-ready results every time.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.4} className="mt-6 flex items-center justify-center gap-3 flex-wrap">
            <a href="#what" className="px-4 py-2 rounded-full bg-button-bg hover:bg-button-bg-hover text-text-active border border-line">What we build</a>
            <a href="#process" className="px-4 py-2 rounded-full bg-button-bg hover:bg-button-bg-hover text-text-active border border-line">How it works</a>
            <a href="#why" className="px-4 py-2 rounded-full bg-button-bg hover:bg-button-bg-hover text-text-active border border-line">Why us</a>
          </ScrollReveal>
        </div>
      </section>

      {/* What We Build */}
      <section className="pb-32" id="what">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <ScrollReveal className="mb-10">
            <p className="text-text-active/80 max-w-[70ch] leading-7">From concept to production, we handle every aspect of modern software development.</p>
          </ScrollReveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <ScrollReveal>
              <div className={cardBase}>
                <div className="flex items-center gap-3 mb-3"><ServiceIcon name="web" /><h3 className="font-display text-2xl font-medium tracking-tighter">Web Applications</h3></div>
                <p className="text-text-active/80 max-w-[70ch]"><strong>Full‑stack web apps,</strong> with modern frameworks, responsive design, and AI‑powered features. From simple landing pages to complex enterprise systems.</p>
                <ul className="mt-4 space-y-2 text-text-active/80 leading-7">
                  <li>React/Next.js frontend development</li>
                  <li>Node.js/Edge/Serverless backends</li>
                  <li>Systems & component design</li>
                </ul>
                <details className="group mt-3">
                  <summary className="cursor-pointer select-none text-text-active/80 hover:opacity-100">More details</summary>
                  <div className="mt-2 space-y-2 leading-7 text-text-active/80">
                    <li>Design-to-code implementation</li>
                    <li>API development & integration</li>
                    <li>Examples: ecommerce, CRM, analytics dashboards, brochure sites</li>
                  </div>
                </details>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.05}>
              <div className={cardBase}>
                <div className="flex items-center gap-3 mb-3"><ServiceIcon name="ai" /><h3 className="font-display text-2xl font-medium tracking-tighter">AI Automation</h3></div>
                <p className="text-text-active/80 max-w-[70ch]"><strong>Intelligent automation,</strong> streamlining operations, reducing manual work, and providing insights via ML and AI integration.</p>
                <ul className="mt-4 space-y-2 text-text-active/80 leading-7">
                  <li>Workflow automation and integrations</li>
                  <li>Machine learning model integration</li>
                  <li>Intelligent search and chatbots</li>
                </ul>
                <details className="group mt-3">
                  <summary className="cursor-pointer select-none text-text-active/80 hover:opacity-100">More details</summary>
                  <div className="mt-2 space-y-2 leading-7 text-text-active/80">
                    <li>Predictive analytics & reporting</li>
                    <li>Examples: chatbots, content generation, lead scoring, inventory optimization</li>
                  </div>
                </details>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <div className={cardBase}>
                <div className="flex items-center gap-3 mb-3"><ServiceIcon name="integrations" /><h3 className="font-display text-2xl font-medium tracking-tighter">System Integration</h3></div>
                <p className="text-text-active/80 max-w-[70ch]"><strong>Seamless integrations,</strong> connecting services, APIs, and third‑party systems into unified workflows that eliminate silos.</p>
                <ul className="mt-4 space-y-2 text-text-active/80 leading-7">
                  <li>Third-party API integrations</li>
                  <li>Legacy system modernization</li>
                  <li>Data pipeline development</li>
                </ul>
                <details className="group mt-3">
                  <summary className="cursor-pointer select-none text-text-active/80 hover:opacity-100">More details</summary>
                  <div className="mt-2 space-y-2 leading-7 text-text-active/80">
                    <li>Microservices architecture</li>
                    <li>Examples: CRM/ERP integration, payment processing, marketing automations, data synchronization</li>
                  </div>
                </details>
              </div>
            </ScrollReveal>

            {/* Strategy card spans full width on large screens */}
            <ScrollReveal delay={0.15} className="md:col-span-2 lg:col-span-3">
              <div className={cardBase}>
                <div className="flex items-center gap-3 mb-3"><ServiceIcon name="strategy" /><h3 className="font-display text-2xl font-medium tracking-tetter">AI Strategy & Consulting</h3></div>
                <p className="text-text-active/80 max-w-[70ch]"><strong>Strategic guidance,</strong> on AI adoption, technology selection, and implementation roadmaps. We help you identify the highest‑impact opportunities for automation in your business.</p>
                <ul className="mt-4 space-y-2 text-text-active/80 leading-7">
                  <li>AI readiness assessment</li>
                  <li>Technology stack recommendations</li>
                  <li>Implementation roadmap planning</li>
                </ul>
                <details className="group mt-3">
                  <summary className="cursor-pointer select-none text-text-active/80 hover:opacity-100">More details</summary>
                  <div className="mt-2 space-y-2 leading-7 text-text-active/80">
                    <li>ROI analysis and metrics</li>
                    <li>Examples: digital transformation, process optimization, technology audits, team training</li>
                  </div>
                </details>
              </div>
            </ScrollReveal>
          </div>
          <ScrollReveal className="text-center mt-12">
            <Button to="/plans" variant="secondary">Not sure what you need? See plan fit →</Button>
          </ScrollReveal>
        </div>
      </section>

      {/* The WHITEWEAVER Process */}
      <section className="pb-24 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <ScrollReveal className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">The WHITEWEAVER Process</h2>
            <p className="mt-4 text-lg text-text-active/80 max-w-3xl mx-auto">Our proven 5-step methodology combines expert engineering with cutting-edge AI automation to deliver exceptional results at unprecedented speed.</p>
          </ScrollReveal>

          {[
            {
              step: '01', title: 'Discovery & Analysis', body: 'We dive deep into your business requirements, technical constraints, and success metrics. Our AI-assisted analysis helps us understand the full scope and identify optimization opportunities.',
              bullets: ['Stakeholder interviews & requirements gathering','Tech/domain assessment','Opportunity & risk analysis','Success metrics and KPI definition']
            },
            {
              step: '02', title: 'Architecture & Planning', body: 'AI-generated system architecture with expert validation ensures optimal scalability and performance. We create detailed technical specifications and implementation roadmaps.',
              bullets: ['User flows & experience design','Technology stack selection','Database and data flow plans','Development timeline planning']
            },
            {
              step: '03', title: 'Rapid Development', body: 'Our multi-agent AI development pipeline accelerates coding while maintaining quality. Expert engineers provide oversight and handle complex integration challenges.',
              bullets: ['AI-accelerated code generation','Continuous integration and testing','Expert code review and optimization','Real-time progress tracking']
            },
            {
              step: '04', title: 'Quality Assurance', body: 'Comprehensive automated testing combined with expert manual validation ensures production-ready quality. Performance optimization and security validation included.',
              bullets: ['Automated + manual test execution','Performance and load testing','Security validation and hardening','Cross-platform compatibility testing']
            },
            {
              step: '05', title: 'Deploy & Optimize', body: 'Production deployment with monitoring, analytics, and ongoing optimization. We ensure your system performs optimally and scales with your business growth.',
              bullets: ['Production environment setup','Performance monitoring & analytics','Ongoing optimization and updates','Documentation & knowledge transfer']
            }
          ].map((row, idx) => (
            <div key={row.step} className={`grid md:grid-cols-2 gap-8 items-start ${idx > 0 ? 'mt-10 md:mt-14' : ''}`}>
              <ScrollReveal>
                <div className="p-6 md:p-8 border border-line rounded-xl bg-button-bg">
                  <div className="flex items-center gap-4 mb-2"><span className="font-display text-2xl">{row.step}</span><h3 className="font-display text-2xl md:text-3xl font-medium tracking-tighter">{row.title}</h3></div>
                  <p className="text-text-active/80">{row.body}</p>
                </div>
              </ScrollReveal>
              <ScrollReveal delay={0.05}>
                <div className="p-6 md:p-8 border border-line rounded-xl bg-white/40">
                  <h4 className="font-medium mb-3">Highlights:</h4>
                  <ul className="space-y-2 text-text-active/80">
                    {row.bullets.slice(0,2).map(b => (<li key={b} className="flex items-start"><svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>{b}</li>))}
                  </ul>
                  <details className="group mt-3">
                    <summary className="cursor-pointer select-none text-text-active/80 hover:opacity-100">All highlights ({`{`}row.bullets.length{`}`})</summary>
                    <ul className="mt-2 space-y-2 text-text-active/80">
                      {row.bullets.map(b => (<li key={b} className="flex items-start"><svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>{b}</li>))}
                    </ul>
                  </details>
                </div>
              </ScrollReveal>
            </div>
          ))}
        </div>
      </section>

      {/* Why Expert Engineering Still Matters */}
      <section className="pb-32" id="why">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <ScrollReveal className="text-center mb-12">
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">Why Expert Engineering Still Matters</h2>
            <p className="mt-4 text-lg text-text-active/80 max-w-3xl mx-auto">AI is powerful, but it’s not magic. Here’s why you need expert engineers to harness its full potential and deliver production-ready, scalable solutions.</p>
          </ScrollReveal>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {title:'AI Tools Alone', items:[
                'Fast prototypes, but often lack production quality and error handling',
                'Generic patterns that may not fit your use case or scale',
                'Security can be shaky without enterprise-grade validation',
                'Limited understanding of performance bottlenecks'
              ]},
              {title:'Expert Engineers Only', items:[
                'Production-ready code, but traditional timelines and cost',
                'Perfect business fit, but slower cycles on complex projects',
                'Robust security and integrations, with more time required',
                'Optimized performance, but manual work takes time'
              ]},
              {title:'WHITEWEAVER Approach', items:[
                'AI + Expert Oversight for speed and quality',
                'Intelligent architecture vetted by experts for scalability',
                'Seamless integrations accelerated by AI tooling',
                'Performance optimized via AI analysis + expert tuning'
              ]}
            ].map(col => (
              <ScrollReveal key={col.title}>
                <div className="border border-line rounded-xl p-6 md:p-8 bg-white/40 h-full">
                  <h3 className="font-display text-2xl font-medium tracking-tighter mb-2">{col.title}</h3>
                  <ul className="space-y-2 text-text-active/80">
                    {col.items.map(i => (<li key={i} className="flex items-start"><svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>{i}</li>))}
                  </ul>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Band */}
      <section className="pb-32" id="cta">
        <div className="max-w-5xl mx-auto px-6 md:px-10 text-center">
          <ScrollReveal>
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">Ready to Experience the Difference?</h2>
            <p className="mt-4 text-lg text-text-active/80">Let our expert team show you how AI-driven automation can transform your next project. Fast delivery, expert quality, production-ready results.</p>
          </ScrollReveal>
          <ScrollReveal delay={0.1} className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button to="/contact">Start Your Project</Button>
            <Button to="/plans" variant="secondary">View Our Plans</Button>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};

export default ServicesPage;
