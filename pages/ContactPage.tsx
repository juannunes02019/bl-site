
import React from 'react';
import AnimatedText from '../components/AnimatedText';
import ScrollReveal from '../components/ScrollReveal';

const ContactPage: React.FC = () => {
    return (
        <div className="pt-32">
            <section className="text-center pb-24 md:pb-32">
                <div className="max-w-4xl mx-auto px-6 md:px-10">
                    <h1 className="font-display text-5xl md:text-8xl font-medium tracking-tighter leading-none">
                        <AnimatedText text="c o n t a c t u s" el="span" className="block"/>
                    </h1>
                     <ScrollReveal delay={0.3}>
                        <p className="mt-6 text-lg text-text-active/80 max-w-2xl mx-auto">
                           Have a project in mind? Let's talk. Fill out the form or reach out to us directly.
                        </p>
                    </ScrollReveal>
                </div>
            </section>

            <section className="pb-24 md:pb-32">
                <div className="max-w-7xl mx-auto px-6 md:px-10 grid md:grid-cols-2 gap-12">
                    <form className="space-y-6">
                         <ScrollReveal>
                            <input type="text" placeholder="Name" className="w-full bg-button-bg p-4 rounded-lg border border-transparent focus:border-line focus:outline-none"/>
                        </ScrollReveal>
                        <ScrollReveal delay={0.1}>
                            <input type="email" placeholder="Email" className="w-full bg-button-bg p-4 rounded-lg border border-transparent focus:border-line focus:outline-none"/>
                        </ScrollReveal>
                         <ScrollReveal delay={0.2}>
                            <input type="tel" placeholder="Phone" className="w-full bg-button-bg p-4 rounded-lg border border-transparent focus:border-line focus:outline-none"/>
                        </ScrollReveal>
                        <ScrollReveal delay={0.3}>
                            <textarea placeholder="Project details" rows={5} className="w-full bg-button-bg p-4 rounded-lg border border-transparent focus:border-line focus:outline-none"></textarea>
                        </ScrollReveal>
                        <ScrollReveal delay={0.4}>
                            <button type="submit" className="w-full bg-button-bg hover:bg-button-bg-hover text-text-active px-6 py-4 rounded-full transition-colors">
                                Send Message
                            </button>
                        </ScrollReveal>
                    </form>
                    <ScrollReveal>
                        <div className="bg-white/50 border border-line p-8 rounded-lg">
                            <h3 className="font-display text-2xl font-medium tracking-tighter mb-6">Contact Details</h3>
                            <div className="space-y-4 text-text-active/80">
                                <p><strong className="text-text-active font-medium block">Email:</strong> hello@whiteweaver.studio</p>
                                <p><strong className="text-text-active font-medium block">Location:</strong> 123 Automation Ave, San Francisco, CA</p>
                                <p><strong className="text-text-active font-medium block">Phone:</strong> +1 (555) 123-4567</p>
                            </div>
                        </div>
                    </ScrollReveal>
                </div>
            </section>
        </div>
    );
};

export default ContactPage;
