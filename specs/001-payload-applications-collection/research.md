# Research: Payload CMS Applications Collection

**Date**: 2025-12-22
**Branch**: `001-payload-applications-collection`

## Executive Summary

Research completed for implementing a Payload CMS collection schema for certification applications. All technical decisions resolved with clear rationale.

---

## Decision 1: Payload CMS Version

**Decision**: Payload CMS v3.x (specifically targeting v3.59.1 or latest 3.x)

**Rationale**:
- v3 is the current stable release with active development
- v3 integrates directly with Next.js as a fullstack framework
- Better TypeScript support and type generation
- Modern architecture with improved performance
- v2.x is legacy and receiving only maintenance updates

**Alternatives Considered**:
- Payload v2.x: Rejected because it's legacy, requires separate Express server setup, less TypeScript integration

---

## Decision 2: Database Adapter

**Decision**: PostgreSQL via `@payloadcms/db-postgres`

**Rationale**:
- Strong relational integrity for application lifecycle tracking
- JSONB data type provides flexible storage for `applicationData` field
- Better query performance for complex filtering and reporting
- Native support for transactions ensuring data consistency
- Industry standard for production applications
- Easier integration with existing enterprise infrastructure

**Alternatives Considered**:
- MongoDB (`@payloadcms/db-mongodb`): Viable for document-centric applications, but PostgreSQL's relational model better suits the structured certification workflow with status transitions and relationships

---

## Decision 3: Testing Framework

**Decision**: Vitest with Payload test utilities

**Rationale**:
- Native ESM support matches modern Payload/Next.js architecture
- Faster execution than Jest
- Compatible with Payload's testing patterns
- Better TypeScript integration out of the box

**Alternatives Considered**:
- Jest: Viable alternative, more ecosystem familiarity, but ESM configuration complexity with Payload v3

---

## Decision 4: Testing Strategy

**Decision**: Three-tier testing approach

### Tier 1: Schema Validation Tests
- Validate field configurations compile correctly
- Test required field enforcement
- Test default value application
- Test select option constraints

### Tier 2: Access Control Tests
- Test admin-only field access (review group)
- Test read/write permissions per field
- Test relationship field access

### Tier 3: Integration Tests
- Test full CRUD operations via Payload Local API
- Test status transitions
- Test timestamp auto-population

**Rationale**: Comprehensive coverage while focusing on certification lifecycle critical paths.

---

## Decision 5: Access Control Implementation

**Decision**: Field-level access control using Payload's `access` property

**Implementation Pattern**:
```typescript
// Admin-only field access
access: {
  read: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
  update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
}
```

**Rationale**:
- Payload provides built-in field-level access control
- Granular control without custom middleware
- Declarative and maintainable

---

## Decision 6: Field Type Mappings

| Requirement | Payload Field Type | Notes |
|------------|-------------------|-------|
| applicationStatus | `select` | With options array, required, defaultValue |
| businessName | `text` | required: true |
| legalName | `text` | optional |
| category | `select` | business category options |
| country | `text` | could be select with country codes |
| website | `text` | URL validation optional |
| contactEmail | `email` | built-in validation |
| applicationData | `json` | flexible schema storage |
| provider | `select` | stripe, razorpay options |
| transactionId | `text` | payment provider reference |
| amount | `number` | decimal support |
| currency | `text` | could be select with ISO codes |
| status (payment) | `select` | pending, paid, failed |
| paidAt | `date` | timestamp |
| reviewer | `relationship` | relationTo: 'users' |
| startedAt/completedAt | `date` | review timestamps |
| internalNotes | `textarea` | multiline text |
| decisionReason | `textarea` | multiline text |
| message | `textarea` | info request message |
| requestedAt/respondedAt | `date` | timestamps |
| visibleToBusiness | `checkbox` | boolean, defaultValue: true |
| certificateId | `text` | unique certificate reference |
| complianceLevel | `select` | certification levels |
| validFrom/validTill | `date` | validity period |
| isPublic | `checkbox` | public visibility flag |

---

## Decision 7: Group Field Organization

**Decision**: Use named group fields for logical organization

**Groups**:
1. `businessSnapshot` - Business information captured at submission
2. `payment` - Payment processing details
3. `review` - Admin review workflow (admin-only)
4. `certification` - Certificate issuance details

**Array**:
1. `infoRequests` - Iterative information request/response cycle

**Rationale**:
- Groups provide visual organization in admin panel
- Named groups create nested data structure for API clarity
- Admin-only group simplifies access control at group level

---

## Decision 8: Timestamps Configuration

**Decision**: Enable built-in timestamps via collection config

```typescript
{
  slug: 'applications',
  timestamps: true, // Adds createdAt, updatedAt automatically
  // ...
}
```

**Rationale**: Payload's built-in timestamp handling is reliable and consistent.

---

## Technical Best Practices Identified

### 1. Collection Export Pattern
```typescript
import type { CollectionConfig } from 'payload'

const Applications: CollectionConfig = {
  slug: 'applications',
  // ...
}

export default Applications
```

### 2. Field Access Control Pattern
```typescript
{
  name: 'review',
  type: 'group',
  access: {
    read: isAdmin,
    update: isAdmin,
  },
  fields: [/* ... */]
}
```

### 3. Relationship Configuration
```typescript
{
  name: 'reviewer',
  type: 'relationship',
  relationTo: 'users',
  admin: {
    description: 'Admin user assigned to review this application'
  }
}
```

### 4. Select Field with Options
```typescript
{
  name: 'applicationStatus',
  type: 'select',
  required: true,
  defaultValue: 'draft',
  options: [
    { label: 'Draft', value: 'draft' },
    { label: 'Submitted', value: 'submitted' },
    // ...
  ]
}
```

---

## Unresolved Items

None. All NEEDS CLARIFICATION items from Technical Context have been resolved.

---

# Extended Research: HinduComplianceApplicationForm

**Date**: 2025-12-25
**Feature**: Business Application Form Schema and Submission API

## Research Topics

### Decision 9: Validation Library Selection

**Decision**: Zod ^3.x

**Rationale**:
- Zod is the most widely adopted TypeScript-first validation library
- First-class TypeScript inference with `z.infer<typeof schema>`
- Works seamlessly with Bun runtime
- Excellent error messages out of the box
- Native async validation support for API routes
- Large ecosystem and community support

**Alternatives Considered**:
- **Valibot**: Smaller bundle size, but less ecosystem adoption
- **Yup**: Older, less TypeScript-friendly
- **io-ts**: Functional programming style, steeper learning curve

---

### Decision 10: Next.js App Router API Routes

**Decision**: Use App Router with `route.ts` convention

**Rationale**:
- Modern Next.js 14+ pattern
- Native Request/Response API
- Better streaming and edge support
- Cleaner file-based routing

**Key Pattern**:
```typescript
// src/app/api/applications/apply/route.ts
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const body = await request.json()
  // validate, store, respond
  return NextResponse.json({ ... })
}
```

---

### Decision 11: Form Structure Design

**Decision**: Sectioned interface with nested objects for logical grouping

**Rationale**:
- Aligns with user-facing form UI sections
- Clear separation of concerns
- Easier validation per section
- Maps cleanly to `applicationData` JSON field

**Sections**:
1. `businessDetails` - Core business information
2. `governance` - Ownership and decision-making structure
3. `ethicsCompliance` - Dharmic ethics and principles
4. `laborAndFinance` - Fair practices and financial transparency
5. `declarations` - Legal attestations and signatures

---

### Decision 12: Payment Placeholder Strategy

**Decision**: Initialize payment with `{ status: 'pending', amount: 0 }` on submission

**Rationale**:
- Applications start unpaid but with payment tracking in place
- Payment is processed later via separate webhook/flow
- Status tracking from the start enables lifecycle management
- Amount set to 0 allows dynamic fee calculation later

---

### Decision 13: BusinessSnapshot Population Strategy

**Decision**: Extract from form `businessDetails` section into `businessSnapshot` fields

**Rationale**:
- Payload CMS already has `businessSnapshot` group with specific fields
- Form submission should populate both `applicationData` (full form) AND `businessSnapshot` (extracted key fields)
- Enables admin panel display and filtering without parsing JSON
- Maintains data integrity snapshot at submission time

**Mapping**:
```
Form businessDetails.businessName → businessSnapshot.businessName
Form businessDetails.legalName → businessSnapshot.legalName
Form businessDetails.category → businessSnapshot.category (converted to Payload enum)
Form businessDetails.country → businessSnapshot.country
Form businessDetails.website → businessSnapshot.website
Form businessDetails.contactEmail → businessSnapshot.contactEmail
```

---

### Decision 14: Category Mapping

**Decision**: Map form `businessType` enum to Payload `category` enum

**Form → Payload Mapping**:
| Form businessType | Payload category |
|-------------------|------------------|
| Company | services |
| Product | manufacturing |
| Service | services |
| Temple | other |
| NGO | other |

**Rationale**:
- Payload category has predefined values: retail, manufacturing, services, technology, healthcare, education, food_beverage, hospitality, other
- Form businessType captures business nature, which maps to broader categories
- Additional `category` field in form for finer classification

---

## Technical Decisions Summary (Extended)

| Decision | Choice | Key Reason |
|----------|--------|------------|
| Validation Library | Zod ^3.x | Best TypeScript inference, Bun-compatible |
| API Pattern | Next.js App Router | Modern standard, native Request/Response |
| Storage | Payload Local API | Type-safe, no HTTP overhead |
| Form Structure | Sectioned nested objects | Logical grouping, easier validation |
| Payment Init | `{ status: 'pending' }` | Lifecycle tracking from start |
| Data Flow | Form → applicationData + businessSnapshot | Admin visibility + full data storage |

---

## References

- Payload CMS v3 Documentation: https://payloadcms.com/docs
- Payload GitHub: https://github.com/payloadcms/payload
- Zod Documentation: https://zod.dev
- Next.js App Router: https://nextjs.org/docs/app
- Context7 Library ID: /payloadcms/payload/v3.59.1
