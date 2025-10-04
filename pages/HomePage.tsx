import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

import AnimatedText from '../components/AnimatedText';
import ScrollReveal from '../components/ScrollReveal';
import Button from '../components/Button';
import ProjectCard from '../components/ProjectCard';
import { projects } from '../data/projects';
import TestimonialsSection from '../components/TestimonialsSection';
import { plans } from '../data/plans';

const featuredProjects = projects.slice(0, 2);

const floatingImages = [
  { id: 1, src: `${import.meta.env.BASE_URL}hero/hero-1.webp`, className: 'absolute top-1/2 -translate-y-1/2 left-[5%] w-[24vw] max-w-[340px] rounded-2xl', yRange: [-20, 20] as [number, number] },
  { id: 2, src: `${import.meta.env.BASE_URL}hero/hero-2.webp`, className: 'absolute top-1/2 -translate-y-[40%] right-[5%] w-[22vw] max-w-[300px] rounded-2xl', yRange: [-30, 30] as [number, number] },
  { id: 3, src: `${import.meta.env.BASE_URL}hero/hero-3.webp`, className: 'absolute top-[25%] right-[8%] w-[26vw] max-w-[380px] rounded-2xl', yRange: [-15, 15] as [number, number] },
];

const mobileImages = [
  `${import.meta.env.BASE_URL}hero/hero-1.webp`,
  `${import.meta.env.BASE_URL}hero/hero-2.webp`,
  `${import.meta.env.BASE_URL}hero/hero-3.png`,
];

const FloatingImage: React.FC<{ imageData: typeof floatingImages[number] }> = ({ imageData }) => {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], imageData.yRange);

  return (
    <motion.div
      key={imageData.id}
      className={imageData.className}
      style={{ y, marginTop: imageData.id === 3 ? -100 : undefined }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.2 + imageData.id * 0.1, ease: [0.22, 1, 0.36, 1] as const }}
    >
      <motion.img
        src={imageData.src}
        alt={`Hero image ${imageData.id}`}
        className="w-full h-auto object-cover rounded-2xl shadow-xl pointer-events-none"
      />
    </motion.div>
  );
};

const HomePage: React.FC = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Desktop Hero */}
        <div className="hidden md:flex min-h-screen flex-col items-center justify-center text-center relative">
          <div className="absolute inset-0 z-10">
            {floatingImages.map((img) => (
              <FloatingImage key={img.id} imageData={img} />
            ))}
          </div>

          <div className="max-w-4xl mx-auto px-6 md:px-10 z-20 relative">
            <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tighter uppercase leading-tight">
              <AnimatedText text="you say ship," el="span" className="block" />
              <AnimatedText text="we automate." el="span" className="block" />
            </h1>
            <ScrollReveal delay={0.6}>
              <p className="mt-6 text-lg text-text-active/80 max-w-xl mx-auto">WHEN AUTOMATION MEETS SOFTWARE DEVELOPMENT</p>
            </ScrollReveal>
          </div>

          <ScrollReveal delay={0.8} className="absolute bottom-10 z-30">
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="w-10 h-10 rounded-full border border-line flex items-center justify-center"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </motion.div>
          </ScrollReveal>
        </div>

        {/* Mobile Hero */}
        <div className="md:hidden flex flex-col pt-32 pb-16 px-6">
          <div className="text-center">
            <h1 className="font-display text-5xl font-medium tracking-tighter leading-none">
              <AnimatedText text="y o u s a y s h i p," el="span" className="block" />
              <AnimatedText text="w e a u t o m a t e." el="span" className="block" />
            </h1>
            <ScrollReveal delay={0.3}>
              <p className="mt-6 text-base text-text-active/80 max-w-md mx-auto">WHEN AUTOMATION MEETS SOFTWARE DEVELOPMENT</p>
            </ScrollReveal>
            <ScrollReveal delay={0.4} className="mt-8 flex flex-col items-center space-y-4">
              <Button to="/contact" className="w-full max-w-xs">
                Start a build
              </Button>
              <Button to="/services" variant="secondary" className="w-full max-w-xs">
                See how it works
              </Button>
            </ScrollReveal>
          </div>
          <div className="mt-16 space-y-8">
            {mobileImages.map((src, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <img
                  src={src}
                  alt={`Mobile project image ${i + 1}`}
                  className="w-full h-auto object-cover rounded-2xl shadow-lg"
                />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <ScrollReveal className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">Featured Work</h2>
          </ScrollReveal>
          <motion.div
            className="grid md:grid-cols-2 gap-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ staggerChildren: 0.08 }}
          >
            {featuredProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </motion.div>
          <ScrollReveal className="text-center mt-12">
            <Button to="/projects" variant="secondary">
              See all projects
            </Button>
          </ScrollReveal>
        </div>
      </section>

      {/* Services Section */}
      <section className="pb-24 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid md:grid-cols-2 gap-12 items-center">
          <ScrollReveal>
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter mb-6">
              Automated from idea to deployment
            </h2>
            <p className="text-text-active/80 mb-8">
              Our proprietary multi-agent pipeline compresses months of work into days. We automate everything from spec
              generation to coding and deployment, ensuring pixel-perfect results with superhuman speed.
            </p>
            <Button to="/services" variant="secondary">
              Our Services
            </Button>
          </ScrollReveal>
          <div className="grid grid-cols-2 gap-4">
            <ScrollReveal delay={0.1}>
              <div className="bg-button-bg aspect-square rounded-lg flex flex-col items-center justify-center p-6 text-center">
                <img
                  src={`${import.meta.env.BASE_URL}agents/stylist.png`}
                  alt="(stylist) UI/UX agent"
                  className="w-full h-full object-cover rounded-md"
                />
                <p className="mt-2 text-xs text-text-active/80">Stylist — UI/UX Design & Branding</p>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.2}>
              <div className="bg-button-bg aspect-square rounded-lg flex flex-col items-center justify-center p-6 text-center mt-12">
                <img
                  src={`${import.meta.env.BASE_URL}agents/smith.png`}
                  alt="(smith) front-end agent"
                  className="w-full h-full object-cover rounded-md"
                />
                <p className="mt-2 text-xs text-text-active/80">Smith — Web & Mobile Development</p>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.3}>
              <div className="bg-button-bg aspect-square rounded-lg flex flex-col items-center justify-center p-6 text-center">
                <p className="mt-2 text-xs text-text-active/80">Foundry — AI Agent Integration</p>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.4}>
              <div className="bg-button-bg aspect-square rounded-lg flex flex-col items-center justify-center p-6 text-center mt-12">
                <img
                  src={`${import.meta.env.BASE_URL}agents/conveyor.png`}
                  alt="(conveyor) CI-CD agent"
                  className="w-full h-full object-cover rounded-md"
                />
                <p className="mt-2 text-xs text-text-active/80">Conveyor — Automation Pipelines</p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <TestimonialsSection />

      {/* Pricing Section */}
      <section className="pb-24 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <ScrollReveal className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">Flexible Plans</h2>
            <p className="mt-4 text-lg text-text-active/80 max-w-2xl mx-auto">
              Transparent pricing for projects of all sizes. Choose a plan to get started.
            </p>
          </ScrollReveal>
          <div className="grid md:grid-cols-2 gap-8 items-start">
            {plans.map((plan, index) => (
              <ScrollReveal key={plan.name} delay={index * 0.1}>
                <motion.div
                  whileHover={{ scale: 1.02, y: -4 }}
                  transition={{ duration: 0.22 }}
                  className="border border-line rounded-lg p-8 h-full flex flex-col"
                >
                  <h2 className="font-display text-3xl font-medium tracking-tighter">{plan.name}</h2>
                  <p className="text-text-active/70 my-2">{plan.description}</p>
                  <p className="font-display text-5xl font-bold my-4">{plan.price}</p>
                  <ul className="space-y-2 text-text-active/80 flex-grow mb-8">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button to="/contact" className="w-full">
                    Choose Plan
                  </Button>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
          <ScrollReveal className="text-center mt-12">
            <Button to="/plans" variant="secondary">
              View all plans & FAQs
            </Button>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

