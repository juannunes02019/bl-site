
import React from 'react';
import { motion } from 'framer-motion';
import AnimatedText from '../components/AnimatedText';
import ScrollReveal from '../components/ScrollReveal';
import Button from '../components/Button';
import Accordion from '../components/Accordion';
import { faqs } from '../data/faqs';
import { plans } from '../data/plans';

const PlansPage: React.FC = () => {
    return (
        <div className="pt-32">
             <section className="text-center pb-24 md:pb-32">
                <div className="max-w-4xl mx-auto px-6 md:px-10">
                    <h1 className="font-display text-5xl md:text-8xl font-medium tracking-tighter leading-none">
                        <AnimatedText text="o u r p l a n s" el="span" className="block"/>
                    </h1>
                    <ScrollReveal delay={0.3}>
                        <p className="mt-6 text-lg text-text-active/80 max-w-2xl mx-auto">
                           Transparent pricing for projects of all sizes. Choose a plan or contact us for a custom quote.
                        </p>
                    </ScrollReveal>
                    <ScrollReveal delay={0.4} className="mt-8">
                        <Button to="/contact">Get Started</Button>
                    </ScrollReveal>
                </div>
            </section>

            <section className="pb-24 md:pb-32">
                <div className="max-w-7xl mx-auto px-6 md:px-10 grid md:grid-cols-2 gap-8 items-start">
                    {plans.map((plan, index) => (
                        <ScrollReveal key={plan.name} delay={index * 0.1}>
                           <motion.div whileHover={{ scale: 1.02, y: -4 }} transition={{ duration: 0.22 }} className="border border-line rounded-lg p-8 h-full flex flex-col">
                                <h2 className="font-display text-3xl font-medium tracking-tighter">{plan.name}</h2>
                                <p className="text-text-active/70 my-2">{plan.description}</p>
                                <p className="font-display text-5xl font-bold my-4">{plan.price}</p>
                                <ul className="space-y-2 text-text-active/80 flex-grow mb-8">
                                    {plan.features.map(feature => <li key={feature} className="flex items-center"><svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>{feature}</li>)}
                                </ul>
                                <Button to="/contact" className="w-full">Choose Plan</Button>
                            </motion.div>
                        </ScrollReveal>
                    ))}
                </div>
            </section>

            <section className="pb-24 md:pb-32">
                <div className="max-w-3xl mx-auto px-6 md:px-10">
                  <ScrollReveal className="text-center mb-16">
                    <h2 className="font-display text-4xl md:text-5xl font-medium tracking-tighter">FAQs</h2>
                  </ScrollReveal>
                  <ScrollReveal>
                     <Accordion items={faqs} />
                  </ScrollReveal>
                </div>
            </section>

        </div>
    );
};

export default PlansPage;
