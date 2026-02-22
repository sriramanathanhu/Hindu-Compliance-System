/**
 * Static homepage content
 * This serves as fallback data when CMS is unavailable
 */

import type { HomepageContent, NavigationItem, SiteSettings } from '@/types';

export const staticHomepageContent: HomepageContent = {
  hero: {
    title: 'Find a Better Business',
    subtitle: 'The BBB helps people find businesses they can trust.',
    background_image: {
      id: 'hero-bg-1',
      url: '/images/hero-bg.jpg',
      alt: 'Better Business Bureau',
    },
    cta_text: '',
    cta_link: '',
    search_placeholder: '',
  },
  secondary_section: {
    title: 'Preserving Sanatan Dharma Through Verified Compliance',
    description: 'The Hindu Compliance System provides authoritative certification for temples, priests, and organizations, ensuring they meet the highest standards of traditional practices and Shastric guidelines.',
    features: [
      {
        id: 'feature-1',
        title: 'Shastric Verification',
        description: 'Rigorous assessment based on authentic Hindu scriptures and traditions',
      },
      {
        id: 'feature-2',
        title: 'Qualified Priests',
        description: 'Certification of priests trained in Vedic rituals and Sanskrit',
      },
      {
        id: 'feature-3',
        title: 'Temple Standards',
        description: 'Verification of temple construction, deity installation, and daily worship protocols',
      },
      {
        id: 'feature-4',
        title: 'Ongoing Monitoring',
        description: 'Regular audits to ensure continued compliance with sacred standards',
      },
    ],
  },
  featured_content: {
    title: 'Comprehensive Certification Categories',
    items: [
      {
        id: 'featured-1',
        title: 'Temple Certification',
        description: 'Complete assessment of temple architecture, deity consecration, and ritual practices',
        link: '/certifications/temples',
      },
      {
        id: 'featured-2',
        title: 'Priest Certification',
        description: 'Verification of Vedic knowledge, ritual competency, and traditional lineage',
        link: '/certifications/priests',
      },
      {
        id: 'featured-3',
        title: 'Organization Compliance',
        description: 'Audit of Hindu cultural organizations, ashrams, and educational institutions',
        link: '/certifications/organizations',
      },
    ],
  },
  fourth_section: {
    part1: {
      title: 'Why Certification Matters',
      content: 'In an era of increasing commercialization and dilution of sacred traditions, Hindu Compliance System certification provides devotees with confidence that temples and priests are adhering to authentic Shastric practices.',
    },
    part2: {
      title: 'Our Impact',
      content: 'Over 500 temples and 1,200 priests have been certified, maintaining a 98% compliance rate with traditional Hindu standards.',
    },
  },
  business_services: {
    title: 'Our Services',
    services: [
      {
        id: 'service-1',
        title: 'Temple Audit & Certification',
        description: 'Comprehensive evaluation of temple facilities, rituals, and administrative practices including architectural compliance, deity installation verification, and financial transparency audit.',
      },
      {
        id: 'service-2',
        title: 'Priest Training & Certification',
        description: 'Professional development programs for Hindu priests covering Vedic scripture knowledge, ritual performance, Sanskrit proficiency, and traditional lineage verification.',
      },
      {
        id: 'service-3',
        title: 'Organization Compliance Review',
        description: 'Standards assessment for Hindu cultural and educational organizations focusing on mission alignment, curriculum review, and ethical standards.',
      },
    ],
  },
  testimonials: {
    title: 'What People Say',
    items: [
      {
        id: 'testimonial-1',
        content: 'The Hindu Compliance System certification gave our temple the credibility needed to attract devotees seeking authentic Vedic traditions.',
        author_name: 'Swami Dharmananda',
        author_role: 'Head Priest, Sri Venkateswara Temple',
        rating: 5,
      },
      {
        id: 'testimonial-2',
        content: 'As a priest, certification helped me demonstrate my qualifications and commitment to preserving traditional Hindu practices.',
        author_name: 'Pandit Rajesh Sharma',
        author_role: 'Certified Hindu Priest',
        rating: 5,
      },
      {
        id: 'testimonial-3',
        content: 'Our organization benefits from the trust and transparency that comes with Hindu Compliance System certification.',
        author_name: 'Dr. Meera Patel',
        author_role: 'Director, Hindu Heritage Foundation',
        rating: 5,
      },
    ],
  },
  last_updated: new Date().toISOString(),
};

export const staticNavigation: NavigationItem[] = [
  {
    id: 'nav-1',
    label: 'Home',
    href: '/',
    order: 1,
  },
  {
    id: 'nav-2',
    label: 'About',
    href: '/about',
    order: 2,
  },
  {
    id: 'nav-3',
    label: 'Certifications',
    href: '/certifications',
    order: 3,
    children: [
      { id: 'nav-3-1', label: 'Temples', href: '/certifications/temples', order: 1, parent_id: 'nav-3' },
      { id: 'nav-3-2', label: 'Priests', href: '/certifications/priests', order: 2, parent_id: 'nav-3' },
      { id: 'nav-3-3', label: 'Organizations', href: '/certifications/organizations', order: 3, parent_id: 'nav-3' },
    ],
  },
  {
    id: 'nav-4',
    label: 'Dashboard',
    href: '/dashboard',
    order: 4,
  },
];

export const staticSiteSettings: SiteSettings = {
  site_name: 'Better Business Bureau',
  site_description: 'Better Business Bureau helps people find and recommend businesses they can trust',
  site_logo: {
    id: 'logo-1',
    url: '/logo.svg',
    alt: 'Better Business Bureau',
  },
  contact_email: 'info@bbb.org',
  social_links: [
    { platform: 'facebook', url: 'https://facebook.com/hinducompliancesystem' },
    { platform: 'twitter', url: 'https://twitter.com/hcs_official' },
    { platform: 'linkedin', url: 'https://linkedin.com/company/hindu-compliance-system' },
  ],
};
