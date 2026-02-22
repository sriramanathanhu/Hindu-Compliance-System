# CMS Data Requirements for Hindu Compliance System Homepage

This document outlines all the data structures that need to be populated in Payload CMS backend for the homepage to display dynamic content.

## Overview

The homepage requires **3 main data structures**:
1. **Homepage Content** (Global/Single) - Main homepage sections
2. **Navigation** (Collection) - Menu items
3. **Site Settings** (Global) - Global site configuration

---

## 1. Homepage Content (Global)

**Type**: Global (Single document)
**Endpoint**: `/api/globals/homepage`

This is the main content structure for the homepage. It contains 6 major sections:

### 1.1 Hero Section
The top banner section with main call-to-action.

**Fields**:
```typescript
{
  title: string                    // Main headline
  subtitle: string                 // Secondary headline
  background_image: MediaItem      // Hero background image
  cta_text?: string               // Primary button text (e.g., "Get Certified")
  cta_link?: string               // Primary button URL
  search_placeholder?: string      // Search input placeholder text
}
```

**Example Data**:
```json
{
  "title": "Hindu Compliance System",
  "subtitle": "Official Certification Platform for Hindu Temples and Organizations",
  "background_image": {
    "url": "/images/hero-bg.jpg",
    "alt": "Hindu temple"
  },
  "cta_text": "Get Certified",
  "cta_link": "/auth/sign-in",
  "search_placeholder": "Search certifications..."
}
```

**Image Requirements**:
- Hero background: 1920x800px, high quality temple/spiritual imagery
- Format: JPG or WebP
- Size: < 500KB (optimized)

---

### 1.2 Secondary Section
Content section explaining the mission and key features.

**Fields**:
```typescript
{
  title: string           // Section headline
  description: string     // Main description paragraph
  features: Feature[]     // Array of 4 feature highlights
}

Feature {
  id: string
  title: string          // Feature title
  description: string    // Feature description
  icon?: MediaItem      // Optional icon/image
}
```

**Example Data**:
```json
{
  "title": "Preserving Sanatan Dharma Through Verified Compliance",
  "description": "The Hindu Compliance System provides authoritative certification for temples, priests, and organizations...",
  "features": [
    {
      "id": "f1",
      "title": "Shastric Verification",
      "description": "Rigorous assessment based on authentic Hindu scriptures and traditions"
    },
    {
      "id": "f2",
      "title": "Qualified Priests",
      "description": "Certification of priests trained in Vedic rituals and Sanskrit"
    },
    {
      "id": "f3",
      "title": "Temple Standards",
      "description": "Verification of temple construction, deity installation, and daily worship protocols"
    },
    {
      "id": "f4",
      "title": "Ongoing Monitoring",
      "description": "Regular audits to ensure continued compliance with sacred standards"
    }
  ]
}
```

**Content Guidelines**:
- Features: Exactly 4 items for optimal layout
- Icon: Optional 64x64px SVG or PNG icons
- Description: 100-150 characters each

---

### 1.3 Featured Content
Certification category highlights.

**Fields**:
```typescript
{
  title: string              // Section title
  items: FeaturedItem[]      // Array of featured categories
}

FeaturedItem {
  id: string
  title: string             // Category name
  description?: string      // Category description
  image?: MediaItem        // Category image
  link?: string            // Link to category page
}
```

**Example Data**:
```json
{
  "title": "Comprehensive Certification Categories",
  "items": [
    {
      "id": "fc1",
      "title": "Temple Certification",
      "description": "Complete assessment of temple architecture, deity consecration, and ritual practices",
      "link": "/certifications/temples"
    },
    {
      "id": "fc2",
      "title": "Priest Certification",
      "description": "Verification of Vedic knowledge, ritual competency, and traditional lineage",
      "link": "/certifications/priests"
    },
    {
      "id": "fc3",
      "title": "Organization Compliance",
      "description": "Audit of Hindu cultural organizations, ashrams, and educational institutions",
      "link": "/certifications/organizations"
    }
  ]
}
```

**Image Requirements** (optional):
- Size: 400x300px
- Format: JPG or WebP
- Content: Relevant imagery for each certification type

---

### 1.4 Fourth Section
Two-column content section with additional information.

**Fields**:
```typescript
{
  part1: SectionPart    // Left column
  part2: SectionPart    // Right column
}

SectionPart {
  title: string
  content: string       // Main text content
  image?: MediaItem    // Optional accompanying image
}
```

**Example Data**:
```json
{
  "part1": {
    "title": "Why Certification Matters",
    "content": "In an era of increasing commercialization and dilution of sacred traditions, Hindu Compliance System certification provides devotees with confidence that temples and priests are adhering to authentic Shastric practices."
  },
  "part2": {
    "title": "Our Impact",
    "content": "Over 500 temples and 1,200 priests have been certified, maintaining a 98% compliance rate with traditional Hindu standards."
  }
}
```

**Content Guidelines**:
- Each part: 150-250 words
- Images: Optional 600x400px
- Use compelling statistics in part2

---

### 1.5 Business Services
Service offerings section.

**Fields**:
```typescript
{
  title: string             // Section title
  services: ServiceItem[]   // Array of services
}

ServiceItem {
  id: string
  title: string            // Service name
  description: string      // Service description
  icon?: MediaItem        // Optional service icon
  link?: string           // Link to service details
}
```

**Example Data**:
```json
{
  "title": "Our Services",
  "services": [
    {
      "id": "s1",
      "title": "Temple Audit & Certification",
      "description": "Comprehensive evaluation of temple facilities, rituals, and administrative practices including architectural compliance, deity installation verification, and financial transparency audit."
    },
    {
      "id": "s2",
      "title": "Priest Training & Certification",
      "description": "Professional development programs for Hindu priests covering Vedic scripture knowledge, ritual performance, Sanskrit proficiency, and traditional lineage verification."
    },
    {
      "id": "s3",
      "title": "Organization Compliance Review",
      "description": "Standards assessment for Hindu cultural and educational organizations focusing on mission alignment, curriculum review, and ethical standards."
    }
  ]
}
```

**Content Guidelines**:
- Services: 3-6 items recommended
- Description: 150-200 words each
- Icons: Optional 80x80px

---

### 1.6 Testimonials Section
Customer/client testimonials.

**Fields**:
```typescript
{
  title: string            // Section title
  items: Testimonial[]     // Array of testimonials
}

Testimonial {
  id: string
  author_name: string      // Person's name
  author_role?: string     // Job title/role
  author_image?: MediaItem // Profile photo
  content: string          // Testimonial text
  rating?: number         // 1-5 star rating
}
```

**Example Data**:
```json
{
  "title": "What People Say",
  "items": [
    {
      "id": "t1",
      "content": "The Hindu Compliance System certification gave our temple the credibility needed to attract devotees seeking authentic Vedic traditions.",
      "author_name": "Swami Dharmananda",
      "author_role": "Head Priest, Sri Venkateswara Temple",
      "rating": 5
    },
    {
      "id": "t2",
      "content": "As a priest, certification helped me demonstrate my qualifications and commitment to preserving traditional Hindu practices.",
      "author_name": "Pandit Rajesh Sharma",
      "author_role": "Certified Hindu Priest",
      "rating": 5
    },
    {
      "id": "t3",
      "content": "Our organization benefits from the trust and transparency that comes with Hindu Compliance System certification.",
      "author_name": "Dr. Meera Patel",
      "author_role": "Director, Hindu Heritage Foundation",
      "rating": 5
    }
  ]
}
```

**Content Guidelines**:
- Testimonials: 3-6 items recommended
- Content: 100-200 characters per testimonial
- Photos: 200x200px circular crop
- Mix different types of users (priests, temple heads, organization leaders)

---

## 2. Navigation (Collection)

**Type**: Collection
**Endpoint**: `/api/navigation`

Menu items for the site header.

**Fields**:
```typescript
{
  id: string
  label: string       // Display text
  href: string        // Link URL
  order: number       // Sort order
  parent_id?: string  // For sub-menu items
  children?: NavigationItem[]  // Nested menu items
}
```

**Example Data**:
```json
[
  {
    "id": "nav-1",
    "label": "Home",
    "href": "/",
    "order": 1
  },
  {
    "id": "nav-2",
    "label": "About",
    "href": "/about",
    "order": 2
  },
  {
    "id": "nav-3",
    "label": "Certifications",
    "href": "/certifications",
    "order": 3,
    "children": [
      {
        "id": "nav-3-1",
        "label": "Temples",
        "href": "/certifications/temples",
        "order": 1,
        "parent_id": "nav-3"
      },
      {
        "id": "nav-3-2",
        "label": "Priests",
        "href": "/certifications/priests",
        "order": 2,
        "parent_id": "nav-3"
      },
      {
        "id": "nav-3-3",
        "label": "Organizations",
        "href": "/certifications/organizations",
        "order": 3,
        "parent_id": "nav-3"
      }
    ]
  },
  {
    "id": "nav-4",
    "label": "Dashboard",
    "href": "/dashboard",
    "order": 4
  }
]
```

**Guidelines**:
- Top-level items: 4-7 recommended
- Sub-menu depth: Maximum 1 level (no nested dropdowns)
- Use `order` field for sorting

---

## 3. Site Settings (Global)

**Type**: Global (Single document)
**Endpoint**: `/api/globals/site-settings`

Global site configuration and branding.

**Fields**:
```typescript
{
  site_name: string              // Site name
  site_logo: MediaItem          // Logo image
  site_description?: string     // Meta description
  contact_email?: string        // Contact email
  contact_phone?: string        // Contact phone
  social_links?: SocialLink[]   // Social media links
}

SocialLink {
  platform: string   // e.g., "facebook", "twitter", "linkedin"
  url: string       // Full URL to profile
}
```

**Example Data**:
```json
{
  "site_name": "Hindu Compliance System",
  "site_logo": {
    "url": "/logo.svg",
    "alt": "Hindu Compliance System"
  },
  "site_description": "Official certification platform for Hindu temples and organizations",
  "contact_email": "info@hinducompliancesystem.org",
  "contact_phone": "+1-555-123-4567",
  "social_links": [
    {
      "platform": "facebook",
      "url": "https://facebook.com/hinducompliancesystem"
    },
    {
      "platform": "twitter",
      "url": "https://twitter.com/hcs_official"
    },
    {
      "platform": "linkedin",
      "url": "https://linkedin.com/company/hindu-compliance-system"
    }
  ]
}
```

**Logo Requirements**:
- Format: SVG (preferred) or PNG
- Size: 200x60px for header
- Background: Transparent
- Colors: Should work on light backgrounds

---

## 4. Media Library

All images referenced above should be uploaded to the Payload Media collection first.

**Media Requirements Summary**:
- Hero background: 1920x800px, < 500KB
- Feature icons: 64x64px (optional)
- Category images: 400x300px (optional)
- Section images: 600x400px (optional)
- Service icons: 80x80px (optional)
- Testimonial photos: 200x200px
- Site logo: 200x60px SVG

**Upload Process**:
1. Upload all images to `/api/media` collection
2. Get the returned `id` and `url` for each image
3. Reference these in the content fields above

---

## 5. Implementation Priority

For immediate homepage functionality, implement in this order:

### Phase 1 - Essential (Homepage will display)
1. ✅ **Homepage Content Global** - All 6 sections
2. ✅ **Media Collection** - Upload images
3. ✅ **Site Settings Global** - Logo and site name

### Phase 2 - Navigation (Full functionality)
4. **Navigation Collection** - Menu items with proper structure

### Phase 3 - Enhancement
5. Add more testimonials
6. Add high-quality images for all sections
7. Create additional service items

---

## 6. API Endpoints Reference

Once populated, the frontend will fetch from:

```
GET /api/globals/homepage       → Homepage content
GET /api/navigation             → Navigation items
GET /api/globals/site-settings  → Site configuration
GET /api/media/:id              → Individual media files
```

**Authentication**:
- Public read access required for these endpoints
- Admin authentication for modifications

---

## 7. Current vs Required State

### Current State (Static)
✅ Homepage displays with hardcoded data in `src/data/homepage.ts`
✅ All content is static and cannot be changed without code deployment

### Required State (Dynamic CMS)
🔄 Payload backend needs these collections/globals created
🔄 Content team can edit via admin panel at `https://hcs-dev.ecitizen.media/admin`
🔄 Frontend automatically fetches and displays CMS content
🔄 Changes appear immediately without code deployment

---

## 8. Next Steps

To enable dynamic CMS content:

1. **Create Payload Collections** (in backend):
   - Create `Homepage` global with all sections
   - Create `Navigation` collection
   - Create `SiteSettings` global
   - Ensure `Media` collection is properly configured

2. **Populate Initial Data**:
   - Upload all images to Media collection
   - Fill Homepage global with content from this document
   - Add navigation menu items
   - Configure site settings

3. **Update Frontend**:
   - Modify `/src/app/(public)/page.tsx` to fetch from CMS
   - Add error handling and fallback to static content
   - Enable dynamic revalidation for performance

4. **Testing**:
   - Verify all content displays correctly
   - Test image loading and optimization
   - Validate responsive layout
   - Check performance metrics

---

**Document Version**: 1.0
**Last Updated**: October 7, 2025
**Status**: Ready for backend implementation
