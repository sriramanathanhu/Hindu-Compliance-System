'use client';

import { Header, Footer } from '@/components/layout';
import { HeroSection } from '@/components/homepage';
import { staticHomepageContent, staticSiteSettings } from '@/data/homepage';

export default function HomePage() {
  // Use static content
  const homepage = staticHomepageContent;
  const siteSettings = staticSiteSettings;

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        siteName={siteSettings?.site_name}
        logoUrl={siteSettings?.site_logo?.url}
      />

      <main className="flex-1">
        <HeroSection hero={homepage.hero} />
      </main>

      <Footer />
    </div>
  );
}
