
import React from 'react';
import { motion } from 'framer-motion';
import AnimatedText from '../components/AnimatedText';
import ScrollReveal from '../components/ScrollReveal';
import ProjectCard from '../components/ProjectCard';
import Button from '../components/Button';
import { projects } from '../data/projects';

const ProjectsPage: React.FC = () => {
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  return (
    <div className="pt-32">
      <section className="text-center pb-24 md:pb-32">
        <div className="max-w-4xl mx-auto px-6 md:px-10">
          <h1 className="font-display text-5xl md:text-8xl font-medium tracking-tighter leading-none">
            <AnimatedText text="o u r w o r k" el="span" className="block"/>
          </h1>
          <ScrollReveal delay={0.3}>
            <p className="mt-6 text-lg text-text-active/80 max-w-2xl mx-auto">
              We build clean, scalable apps and sites that drive results. Explore a selection of our recent projects.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.4} className="mt-8">
            <Button to="/contact">Start a build</Button>
          </ScrollReveal>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default ProjectsPage;
