
import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { projects } from '../data/projects';
import ScrollReveal from '../components/ScrollReveal';
import Button from '../components/Button';

const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const project = projects.find(p => p.slug === slug);

  useEffect(() => {
    if (!project) {
        // Redirect to projects page if not found, after a small delay to avoid flicker
        const timer = setTimeout(() => navigate('/projects'), 100);
        return () => clearTimeout(timer);
    }
  }, [project, navigate]);
  
  if (!project) {
    return <div className="h-screen w-full flex items-center justify-center">Loading project...</div>;
  }

  return (
    <div className="pt-32">
      <section className="pb-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <ScrollReveal>
            <h1 className="font-display text-5xl md:text-8xl font-medium tracking-tighter">{project.title}</h1>
          </ScrollReveal>
          <ScrollReveal delay={0.2} className="mt-8 border-y border-line py-6 grid md:grid-cols-4 gap-8 text-sm">
            <div>
              <p className="text-text-active/70 mb-1">Client</p>
              <p className="font-medium">{project.client}</p>
            </div>
            <div>
              <p className="text-text-active/70 mb-1">Expertise</p>
              <p className="font-medium">{project.expertise.join(', ')}</p>
            </div>
            <div>
              <p className="text-text-active/70 mb-1">Date</p>
              <p className="font-medium">{project.date}</p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-8">
            {project.images.map((image, index) => (
                <ScrollReveal key={index} delay={index * 0.1}>
                    <img src={image} alt={`${project.title} screenshot ${index + 1}`} className="w-full h-auto object-cover rounded-lg"/>
                </ScrollReveal>
            ))}
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="max-w-4xl mx-auto px-6 md:px-10 grid md:grid-cols-2 gap-12">
            <ScrollReveal>
                <h2 className="font-display text-3xl font-medium tracking-tighter mb-4">About project</h2>
                <p className="text-text-active/80">{project.description}</p>
            </ScrollReveal>
            <ScrollReveal delay={0.1}>
                <h2 className="font-display text-3xl font-medium tracking-tighter mb-4">Our mission</h2>
                <p className="text-text-active/80">{project.mission}</p>
            </ScrollReveal>
        </div>
      </section>
      
      <section className="text-center pb-24 md:pb-32">
        <div className="max-w-4xl mx-auto px-6 md:px-10">
            <ScrollReveal>
                <h2 className="font-display text-3xl font-medium tracking-tighter mb-8">Ready to build?</h2>
                <Button to="/contact" variant="primary">Start your build</Button>
                <Link to="/projects" className="block mt-6 text-sm text-text-active/70 hover:text-text-active">Back to Works</Link>
            </ScrollReveal>
        </div>
      </section>

    </div>
  );
};

export default ProjectDetailPage;
