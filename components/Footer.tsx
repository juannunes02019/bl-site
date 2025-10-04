import React from 'react';
import { Link } from 'react-router-dom';
import AnimatedText from './AnimatedText';

const socialLinks = ['LinkedIn', 'Instagram', 'Facebook'];
const quickLinks = [
  { path: '/projects', label: 'Works' },
  { path: '/services', label: 'Services' },
  { path: '/plans', label: 'Plans' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

const Footer: React.FC = () => {
  return (
    <footer className="bg-bg border-t border-line">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-24">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-6xl font-medium tracking-tighter">
             <AnimatedText text="Let's build together" el="span" className="block"/>
          </h2>
          <Link to="/contact">
            <button className="mt-8 bg-button-bg hover:bg-button-bg-hover text-text-active px-8 py-4 rounded-full transition-colors">
              Start a project
            </button>
          </Link>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left border-t border-line pt-8">
          <div className="mb-4 md:mb-0">
            <p className="text-sm">&copy; {new Date().getFullYear()} WHITEWEAVER Studio. All rights reserved.</p>
          </div>
          <div className="flex items-center space-x-6 mb-4 md:mb-0">
            {socialLinks.map(link => <a key={link} href="#" className="text-sm text-text-active/70 hover:text-text-active">{link}</a>)}
          </div>
          <nav className="flex items-center space-x-6">
            {quickLinks.map(link => <Link key={link.path} to={link.path} className="text-sm text-text-active/70 hover:text-text-active">{link.label}</Link>)}
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;