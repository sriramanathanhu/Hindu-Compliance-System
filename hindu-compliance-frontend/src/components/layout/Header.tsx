'use client';

import Link from 'next/link';
import { useState } from 'react';

interface HeaderProps {
  siteName?: string;
  logoUrl?: string;
}

export function Header({ siteName = 'Better Business Bureau', logoUrl }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const hamburgerMenuItems = [
    { label: 'Consumer Account', href: '/account' },
    { label: 'Get a Quote', href: '/get-quote' },
    { label: 'Start a Review', href: '/reviews/new' },
    { label: 'File a Complaint', href: '/complaints/new' },
    { label: 'BBB Scam Tracker', href: '/scam-tracker' },
    { label: 'Get Your Business Listed', href: '/business/list' },
    { label: 'BBB Accreditation', href: '/accreditation' },
    { label: 'Apply for Accreditation', href: '/accreditation/apply' },
    { label: 'Business Resources', href: '/resources/business' },
    { label: 'For Consumers', href: '/consumers' },
    { label: 'Careers', href: '/careers' },
    { label: 'BBB Directory', href: '/directory' },
    { label: 'Give.org', href: 'https://give.org', external: true },
    { label: 'News', href: '/news' },
    { label: 'About BBB', href: '/about' },
    { label: 'Mission and Vision', href: '/about/mission' },
    { label: 'FAQs', href: '/faqs' },
  ];

  return (
    <header className="bg-white border-b border-neutral-200 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            {logoUrl && (
              <img src={logoUrl} alt={siteName} className="h-10 w-auto" />
            )}
            <span className="text-xl font-heading font-bold text-primary-700">
              {siteName}
            </span>
          </Link>

          {/* Desktop Navigation - Left Aligned Items */}
          <nav className="hidden lg:flex items-center gap-6 flex-1 ml-12">
            <Link
              href="/resources/business"
              className="text-neutral-700 hover:text-primary-600 font-medium transition-colors"
            >
              Resources for Business
            </Link>
            <Link
              href="/locations"
              className="text-neutral-700 hover:text-primary-600 font-medium transition-colors"
            >
              Location
            </Link>
          </nav>

          {/* Hamburger Menu Button - Desktop & Mobile */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 rounded-lg hover:bg-neutral-100 transition-colors flex items-center gap-2"
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
            <span className="hidden lg:inline text-neutral-700 font-medium">Menu</span>
          </button>
        </div>

        {/* Hamburger Menu Dropdown */}
        {isMenuOpen && (
          <div className="absolute top-16 right-0 w-full lg:w-80 bg-white border-b border-neutral-200 shadow-lg">
            <nav className="py-4 px-6 max-h-[calc(100vh-4rem)] overflow-y-auto">
              <div className="flex flex-col gap-3">
                {hamburgerMenuItems.map((item, index) => (
                  item.external ? (
                    <a
                      key={index}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-neutral-700 hover:text-primary-600 hover:bg-neutral-50 font-medium transition-colors py-2 px-3 rounded"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      key={index}
                      href={item.href}
                      className="text-neutral-700 hover:text-primary-600 hover:bg-neutral-50 font-medium transition-colors py-2 px-3 rounded"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  )
                ))}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
