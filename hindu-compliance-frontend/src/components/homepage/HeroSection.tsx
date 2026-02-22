'use client';

import { useState } from 'react';
import type { HeroSection as HeroSectionType } from '@/types';

interface HeroSectionProps {
  hero: HeroSectionType;
}

export function HeroSection({ hero }: HeroSectionProps) {
  const [businessCategory, setBusinessCategory] = useState('');
  const [location, setLocation] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (businessCategory && location) {
      // Search functionality will be implemented later
      console.log('Search:', { businessCategory, location });
      // TODO: Navigate to search results page
    }
  };

  const isSearchEnabled = businessCategory.trim() !== '' && location.trim() !== '';

  return (
    <section className="relative">
      {/* Main Hero Section */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-4">
              {hero.title}
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-10">
              {hero.subtitle}
            </p>

            {/* Dual Search Bars */}
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
              <div className="bg-white rounded-lg shadow-xl p-4 md:p-6">
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  {/* Business Category Search */}
                  <div>
                    <label htmlFor="business-category" className="sr-only">
                      Business Category
                    </label>
                    <input
                      id="business-category"
                      type="text"
                      value={businessCategory}
                      onChange={(e) => setBusinessCategory(e.target.value)}
                      placeholder="Business Category"
                      className="w-full px-4 py-3 border border-neutral-300 rounded-lg text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      aria-label="Enter business category"
                    />
                  </div>

                  {/* Location Search */}
                  <div>
                    <label htmlFor="location" className="sr-only">
                      Location
                    </label>
                    <input
                      id="location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Location (City, State, or ZIP)"
                      className="w-full px-4 py-3 border border-neutral-300 rounded-lg text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      aria-label="Enter location"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!isSearchEnabled}
                  className={`w-full md:w-auto px-8 py-3 rounded-lg font-semibold transition-all ${
                    isSearchEnabled
                      ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-md hover:shadow-lg'
                      : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
                  }`}
                >
                  Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Business Services Section */}
      <div className="bg-neutral-100 border-t border-neutral-200 py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-xl font-heading font-semibold text-neutral-900 mb-4 text-center md:text-left">
              Services for Businesses:
            </h2>
            <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-center md:items-start">
              <a
                href="/accreditation"
                className="text-primary-600 hover:text-primary-700 font-semibold hover:underline transition-colors"
              >
                BBB Accreditation
              </a>
              <a
                href="/accreditation/apply"
                className="text-primary-600 hover:text-primary-700 font-semibold hover:underline transition-colors"
              >
                Apply for Accreditation
              </a>
              <a
                href="/business/list"
                className="text-primary-600 hover:text-primary-700 font-semibold hover:underline transition-colors"
              >
                List Your Business for Free
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
