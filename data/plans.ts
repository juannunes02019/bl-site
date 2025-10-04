import type { Plan } from '../types';

// Whiteweaver Generous Pricing (EUR)
export const plans: Plan[] = [
  {
    name: 'Starter',
    price: '€250',
    description: 'Great for: I just need to be findable and contactable.',
    features: [
      'Up to 2 pages (e.g., Home + Contact)',
      'Your logo, colors, photos, and short text',
      'Contact form + call/email/WhatsApp button',
      'SEO basics included',
      '1 revision round',
      'Delivery: same day or next day',
      'Optional add-on (Starter only): AEO Quick Pack (+€90) – TL;DR answer, 46 FAQs, titles/descriptions, visible “Updated on”, sitemap',
    ],
  },
  {
    name: 'Core',
    price: '€500',
    description: 'Great for: I want a proper website that brings inquiries.',
    features: [
      'Up to 5 pages',
      'Contact form → your email',
      '2 extras included (map, calendar, photo gallery, video block, FAQ)',
      'Simple updates guide (PDF)',
      'SEO + AEO/GEO included',
      '3 revision rounds',
      'Delivery: ~12 days',
      'Bonus: Add your Google Business link or Facebook button',
    ],
  },
  {
    name: 'Pro',
    price: '€750',
    description: 'Great for: I need login or simple checkout, plus content I can edit.',
    features: [
      'Up to 8 pages',
      'Choose one: (A) Customer login (basic) or (B) Checkout for ≤12 products/services',
      'Editable content (add/edit items like posts, cars, services)',
      'Email notifications for new messages/orders',
      'SEO + AEO/GEO/LLMO included',
      '4 revision rounds',
      'Delivery: ~23 days',
      'Bonus: 1 month of quick fixes (small text/image changes)',
    ],
  },
  {
    name: 'Scale',
    price: '€1,100',
    description: 'Great for: I want login + payments + a simple admin.',
    features: [
      'Up to 12 pages',
      'Login with roles: user + admin (protected pages)',
      'Payments for up to 3 products/plans',
      'Admin page to add/edit things (simple tables & search)',
      'Speed boost + SEO basics (titles, descriptions, sitemap)',
      'SEO + AEO/GEO/LLMO included',
      '5 revision rounds',
      'Delivery: ~35 days',
      'Bonus: 1 month of quick fixes + 15‑min handover video',
    ],
  },
];
