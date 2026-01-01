# Data Model: Applications Collection

**Date**: 2025-12-22
**Branch**: `001-payload-applications-collection`

## Entity Overview

The `Applications` collection represents a certification application throughout its complete lifecycle, from initial draft to certified status or expiration.

---

## Entity: Application

### Core Fields

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | ObjectId | auto | auto | MongoDB document identifier |
| `applicationStatus` | select | yes | `draft` | Current lifecycle state |
| `applicationData` | json | yes | - | Flexible application form data |
| `createdAt` | date | auto | auto | Record creation timestamp |
| `updatedAt` | date | auto | auto | Last modification timestamp |

### Group: businessSnapshot

Captures business information at time of application submission.

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `businessSnapshot.businessName` | text | yes | - | Trading/display name |
| `businessSnapshot.legalName` | text | no | - | Registered legal entity name |
| `businessSnapshot.category` | select | no | - | Business category classification |
| `businessSnapshot.country` | text | no | - | Country of operation |
| `businessSnapshot.website` | text | no | - | Business website URL |
| `businessSnapshot.contactEmail` | email | yes | - | Primary contact email |

### Group: payment

Payment processing information.

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `payment.provider` | select | no | - | Payment gateway (stripe, razorpay) |
| `payment.transactionId` | text | no | - | Payment provider transaction reference |
| `payment.amount` | number | no | - | Payment amount |
| `payment.currency` | text | no | - | ISO currency code |
| `payment.status` | select | no | - | Payment status (pending, paid, failed) |
| `payment.paidAt` | date | no | - | Payment completion timestamp |

### Group: review (Admin-Only)

Internal review workflow fields. Access restricted to admin users.

| Field | Type | Required | Default | Access | Description |
|-------|------|----------|---------|--------|-------------|
| `review.reviewer` | relationship | no | - | admin | Assigned reviewer (→ users) |
| `review.startedAt` | date | no | - | admin | Review start timestamp |
| `review.completedAt` | date | no | - | admin | Review completion timestamp |
| `review.internalNotes` | textarea | no | - | admin | Private reviewer notes |
| `review.decisionReason` | textarea | no | - | admin | Documented decision rationale |

### Array: infoRequests

Iterative information request/response cycle.

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `infoRequests[].message` | textarea | no | - | Information request content |
| `infoRequests[].requestedAt` | date | no | - | Request timestamp |
| `infoRequests[].respondedAt` | date | no | - | Response timestamp |
| `infoRequests[].visibleToBusiness` | checkbox | no | `true` | Visibility to applicant |

### Group: certification

Certificate issuance details.

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `certification.certificateId` | text | no | - | Unique certificate identifier |
| `certification.complianceLevel` | select | no | - | Certification tier/level |
| `certification.validFrom` | date | no | - | Certificate validity start |
| `certification.validTill` | date | no | - | Certificate expiration date |
| `certification.isPublic` | checkbox | no | - | Public certificate visibility |

---

## State Machine: applicationStatus

```
┌──────────┐
│  draft   │ ← Initial state
└────┬─────┘
     │ submit
     ▼
┌──────────┐
│submitted │
└────┬─────┘
     │ payment confirmed
     ▼
┌──────────┐
│   paid   │
└────┬─────┘
     │ begin review
     ▼
┌────────────────┐
│  under_review  │◄─────────────┐
└────┬───────────┘              │
     │                          │
     ├─── request info ────►┌───┴─────────────────┐
     │                      │more_info_requested  │
     │                      └─────────────────────┘
     │                          │ info provided
     │◄─────────────────────────┘
     │
     ├─── approve ────►┌──────────┐
     │                 │ approved │
     │                 └────┬─────┘
     │                      │ issue certificate
     │                      ▼
     │                 ┌──────────┐
     │                 │certified │
     │                 └────┬─────┘
     │                      │ validity expires
     │                      ▼
     │                 ┌──────────┐
     │                 │ expired  │
     │                 └──────────┘
     │
     └─── reject ─────►┌──────────┐
                       │ rejected │
                       └──────────┘
```

### Status Definitions

| Status | Description | Next States |
|--------|-------------|-------------|
| `draft` | Application in progress, not submitted | `submitted` |
| `submitted` | Application submitted, awaiting payment | `paid` |
| `paid` | Payment confirmed, queued for review | `under_review` |
| `under_review` | Active review in progress | `more_info_requested`, `approved`, `rejected` |
| `more_info_requested` | Awaiting additional information | `under_review` |
| `approved` | Application approved, pending certification | `certified` |
| `rejected` | Application rejected | - (terminal) |
| `certified` | Certificate issued and active | `expired` |
| `expired` | Certificate validity expired | - (terminal) |

---

## Relationships

### Application → Users (reviewer)

```
Applications.review.reviewer ──────► Users.id
         (many-to-one)
```

- **Cardinality**: Many applications can be assigned to one reviewer
- **Purpose**: Track which admin user is responsible for review
- **Access**: Admin-only (part of review group)

---

## Indexes (Recommended)

| Index | Fields | Purpose |
|-------|--------|---------|
| Status lookup | `applicationStatus` | Filter by status |
| Business search | `businessSnapshot.businessName` | Search applications |
| Email lookup | `businessSnapshot.contactEmail` | Find by contact |
| Certificate lookup | `certification.certificateId` | Certificate verification |
| Reviewer queue | `review.reviewer`, `applicationStatus` | Reviewer workload |
| Expiration check | `certification.validTill`, `applicationStatus` | Expiration monitoring |

---

## Validation Rules

### Field-Level Validation

| Field | Validation | Error Message |
|-------|------------|---------------|
| `businessSnapshot.contactEmail` | Email format | "Invalid email address" |
| `applicationStatus` | Enum constraint | "Invalid application status" |
| `payment.status` | Enum constraint | "Invalid payment status" |
| `payment.provider` | Enum constraint | "Invalid payment provider" |

### Business Rules

1. **Required for submission**: `businessSnapshot.businessName`, `businessSnapshot.contactEmail`, `applicationData` must be populated before transitioning from `draft` to `submitted`

2. **Payment completion**: `payment.status` must be `paid` before transitioning to `paid` status

3. **Review assignment**: `review.reviewer` should be set when entering `under_review` status

4. **Certification requirements**: `certification.certificateId`, `certification.validFrom`, `certification.validTill` must be set before transitioning to `certified`

---

## Select Options Reference

### applicationStatus
```typescript
['draft', 'submitted', 'paid', 'under_review', 'more_info_requested', 'approved', 'rejected', 'certified', 'expired']
```

### businessSnapshot.category
```typescript
// To be defined based on business requirements
['retail', 'manufacturing', 'services', 'technology', 'healthcare', 'education', 'other']
```

### payment.provider
```typescript
['stripe', 'razorpay']
```

### payment.status
```typescript
['pending', 'paid', 'failed']
```

### certification.complianceLevel
```typescript
// To be defined based on certification tiers
['basic', 'standard', 'advanced', 'premium']
```

---

# Extended Data Model: HinduComplianceApplicationForm

**Date**: 2025-12-25
**Purpose**: TypeScript interface defining the structure of `applicationData` JSON field

## Entity: HinduComplianceApplicationForm

This interface structures the form data that businesses submit when applying for Hindu compliance certification. The entire form is stored in the `applicationData` JSON field of the Applications collection.

### Section: businessDetails

Core business identification information.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `businessName` | string | yes | Primary trading name |
| `legalName` | string | no | Registered legal entity name |
| `businessType` | enum | yes | Company \| Product \| Service \| Temple \| NGO |
| `category` | string | no | Business category/industry |
| `country` | string | no | Country of registration |
| `state` | string | no | State/province |
| `city` | string | no | City |
| `website` | string | no | Business website URL |
| `contactEmail` | string | yes | Primary contact email |

### Section: governance

Ownership and decision-making structure.

| Field | Type | Required | Condition | Description |
|-------|------|----------|-----------|-------------|
| `hasNonHinduInvestors` | boolean | yes | - | Whether non-Hindu investors exist |
| `investorDisclosure` | string | conditional | if `hasNonHinduInvestors=true` | Details of non-Hindu investors |
| `decisionMakingProcess` | string | no | - | Description of governance structure |

### Section: ethicsCompliance

Dharmic ethics and principles adherence.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `followsAhimsaPrinciples` | boolean | yes | Commitment to non-violence |
| `usesAnimalTesting` | boolean | yes | Whether animal testing is used |
| `meatAlcoholInvolvement` | enum | yes | None \| Sells \| Manufactures \| Distributes |
| `environmentalImpactStatement` | string | no | Environmental sustainability practices |

### Section: laborAndFinance

Fair labor and financial practices.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `fairWagePolicy` | boolean | yes | Commitment to fair wages |
| `debtInterestCompliance` | string | no | Approach to ethical lending/borrowing |
| `donationsCharityTransparency` | boolean | yes | Transparency in charitable activities |

### Section: declarations

Legal attestations and signature.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `agreesToDharmaStandards` | boolean | yes | Agreement to Dharmic standards |
| `truthDeclaration` | boolean | yes | Attestation that all information is truthful |
| `signatureName` | string | yes | Name of signatory |
| `submittedAt` | ISO date | auto | Submission timestamp (auto-filled) |

---

## TypeScript Interface

```typescript
/**
 * Hindu Compliance Application Form
 *
 * This interface defines the structure of business-submitted certification data.
 * The form data is stored in the `applicationData` JSON field of the Applications collection.
 *
 * Key Design Principles:
 * - Businesses submit this data via frontend API
 * - Admin review happens in Payload CMS admin panel
 * - Businesses cannot mutate data after submission
 * - Certification decisions are Dharma-authority driven
 */
export interface HinduComplianceApplicationForm {
  /** Section 1: Core business identification */
  businessDetails: {
    businessName: string          // Required - Primary trading name
    legalName?: string            // Optional - Registered legal name
    businessType: BusinessType    // Required - Company | Product | Service | Temple | NGO
    category?: string             // Optional - Business category/industry
    country?: string              // Optional - Country of registration
    state?: string                // Optional - State/province
    city?: string                 // Optional - City
    website?: string              // Optional - Business website URL
    contactEmail: string          // Required - Primary contact email
  }

  /** Section 2: Ownership and governance structure */
  governance: {
    hasNonHinduInvestors: boolean      // Required
    investorDisclosure?: string        // Conditional - required if hasNonHinduInvestors is true
    decisionMakingProcess?: string     // Optional
  }

  /** Section 3: Dharmic ethics and principles */
  ethicsCompliance: {
    followsAhimsaPrinciples: boolean       // Required - Commitment to non-violence
    usesAnimalTesting: boolean             // Required
    meatAlcoholInvolvement: MeatAlcoholInvolvement  // Required
    environmentalImpactStatement?: string  // Optional
  }

  /** Section 4: Fair labor and financial practices */
  laborAndFinance: {
    fairWagePolicy: boolean                 // Required
    debtInterestCompliance?: string         // Optional
    donationsCharityTransparency: boolean   // Required
  }

  /** Section 5: Legal attestations */
  declarations: {
    agreesToDharmaStandards: boolean  // Required
    truthDeclaration: boolean         // Required
    signatureName: string             // Required
    submittedAt: string               // Auto-filled ISO date string
  }
}

/** Business type classification */
export type BusinessType = 'Company' | 'Product' | 'Service' | 'Temple' | 'NGO'

/** Meat and alcohol involvement level */
export type MeatAlcoholInvolvement = 'None' | 'Sells' | 'Manufactures' | 'Distributes'
```

---

## Data Flow: Form Submission

```
┌─────────────────────────────────────────────────────────────────┐
│                 POST /api/applications/apply                     │
│                                                                  │
│  Request Body: HinduComplianceApplicationForm                   │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Zod Validation                                │
│                                                                  │
│  - Validate all required fields                                  │
│  - Validate enum constraints                                     │
│  - Check conditional fields (investorDisclosure)                 │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                 Payload Local API                                │
│                                                                  │
│  payload.create({                                               │
│    collection: 'applications',                                   │
│    data: {                                                       │
│      applicationStatus: 'submitted',                             │
│      applicationData: form,                  ◄── Full form JSON  │
│      businessSnapshot: {                     ◄── Extracted keys  │
│        businessName: form.businessDetails.businessName,          │
│        legalName: form.businessDetails.legalName,                │
│        category: mapBusinessType(form.businessDetails.businessType), │
│        country: form.businessDetails.country,                    │
│        website: form.businessDetails.website,                    │
│        contactEmail: form.businessDetails.contactEmail,          │
│      },                                                          │
│      payment: {                              ◄── Payment placeholder │
│        status: 'pending',                                        │
│        amount: 0,                                                │
│      },                                                          │
│    }                                                             │
│  })                                                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Validation Rules

### Required Field Validation

| Field Path | Validation |
|------------|------------|
| `businessDetails.businessName` | Non-empty string |
| `businessDetails.businessType` | One of: Company, Product, Service, Temple, NGO |
| `businessDetails.contactEmail` | Valid email format |
| `governance.hasNonHinduInvestors` | Boolean |
| `governance.investorDisclosure` | Required if `hasNonHinduInvestors` is true |
| `ethicsCompliance.followsAhimsaPrinciples` | Boolean |
| `ethicsCompliance.usesAnimalTesting` | Boolean |
| `ethicsCompliance.meatAlcoholInvolvement` | One of: None, Sells, Manufactures, Distributes |
| `laborAndFinance.fairWagePolicy` | Boolean |
| `laborAndFinance.donationsCharityTransparency` | Boolean |
| `declarations.agreesToDharmaStandards` | Must be true |
| `declarations.truthDeclaration` | Must be true |
| `declarations.signatureName` | Non-empty string |

### Business Rules

1. **Conditional Disclosure**: If `governance.hasNonHinduInvestors` is `true`, `governance.investorDisclosure` becomes required

2. **Declaration Requirements**: Both `agreesToDharmaStandards` and `truthDeclaration` must be `true` for submission to proceed

3. **Auto-Population**: `declarations.submittedAt` is automatically set to current ISO timestamp on server

4. **Category Mapping**: `businessDetails.businessType` is mapped to Payload's `businessSnapshot.category` enum:
   - Company → services
   - Product → manufacturing
   - Service → services
   - Temple → other
   - NGO → other
