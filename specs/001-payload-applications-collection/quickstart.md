# Quickstart: Applications Collection

**Date**: 2025-12-22
**Branch**: `001-payload-applications-collection`

## Prerequisites

- Node.js v18+ LTS
- PostgreSQL (local or cloud-hosted)
- npm or pnpm

## Project Setup

### 1. Initialize Payload Project (if new)

```bash
npx create-payload-app@latest hindu-compliance-system
# Select: blank template
# Select: PostgreSQL
# Select: TypeScript
```

### 2. Install Dependencies

```bash
cd hindu-compliance-system
npm install
```

### 3. Environment Configuration

Create `.env` file:

```env
DATABASE_URI=postgresql://postgres:password@localhost:5432/hindu_compliance
PAYLOAD_SECRET=your-super-secret-key-change-in-production
```

## Add Applications Collection

### 1. Create Collection File

Create `src/collections/Applications.ts`:

```typescript
import type { CollectionConfig } from 'payload'

/**
 * Applications Collection
 *
 * Manages certification applications through their complete lifecycle:
 * draft → submitted → paid → under_review → approved/rejected → certified → expired
 *
 * Key features:
 * - Business information snapshot at submission
 * - Payment tracking (Stripe/Razorpay)
 * - Admin-only review workflow
 * - Information request/response cycle
 * - Certificate issuance and expiry management
 */
const Applications: CollectionConfig = {
  slug: 'applications',
  timestamps: true,
  admin: {
    useAsTitle: 'businessSnapshot.businessName',
    defaultColumns: ['businessSnapshot.businessName', 'applicationStatus', 'createdAt'],
  },
  fields: [
    // Status field - tracks application lifecycle
    {
      name: 'applicationStatus',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Submitted', value: 'submitted' },
        { label: 'Paid', value: 'paid' },
        { label: 'Under Review', value: 'under_review' },
        { label: 'More Info Requested', value: 'more_info_requested' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Certified', value: 'certified' },
        { label: 'Expired', value: 'expired' },
      ],
    },
    // Business snapshot - captured at application time
    {
      name: 'businessSnapshot',
      type: 'group',
      fields: [
        { name: 'businessName', type: 'text', required: true },
        { name: 'legalName', type: 'text' },
        { name: 'category', type: 'select', options: ['retail', 'manufacturing', 'services', 'technology', 'healthcare', 'education', 'other'] },
        { name: 'country', type: 'text' },
        { name: 'website', type: 'text' },
        { name: 'contactEmail', type: 'email', required: true },
      ],
    },
    // Flexible application data
    {
      name: 'applicationData',
      type: 'json',
      required: true,
    },
    // Payment information
    {
      name: 'payment',
      type: 'group',
      fields: [
        { name: 'provider', type: 'select', options: [{ label: 'Stripe', value: 'stripe' }, { label: 'Razorpay', value: 'razorpay' }] },
        { name: 'transactionId', type: 'text' },
        { name: 'amount', type: 'number' },
        { name: 'currency', type: 'text' },
        { name: 'status', type: 'select', options: [{ label: 'Pending', value: 'pending' }, { label: 'Paid', value: 'paid' }, { label: 'Failed', value: 'failed' }] },
        { name: 'paidAt', type: 'date' },
      ],
    },
    // Review workflow (admin-only)
    {
      name: 'review',
      type: 'group',
      access: {
        read: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
        update: ({ req: { user } }) => Boolean(user?.roles?.includes('admin')),
      },
      fields: [
        { name: 'reviewer', type: 'relationship', relationTo: 'users' },
        { name: 'startedAt', type: 'date' },
        { name: 'completedAt', type: 'date' },
        { name: 'internalNotes', type: 'textarea' },
        { name: 'decisionReason', type: 'textarea' },
      ],
    },
    // Information requests array
    {
      name: 'infoRequests',
      type: 'array',
      fields: [
        { name: 'message', type: 'textarea' },
        { name: 'requestedAt', type: 'date' },
        { name: 'respondedAt', type: 'date' },
        { name: 'visibleToBusiness', type: 'checkbox', defaultValue: true },
      ],
    },
    // Certification details
    {
      name: 'certification',
      type: 'group',
      fields: [
        { name: 'certificateId', type: 'text' },
        { name: 'complianceLevel', type: 'select', options: ['basic', 'standard', 'advanced', 'premium'] },
        { name: 'validFrom', type: 'date' },
        { name: 'validTill', type: 'date' },
        { name: 'isPublic', type: 'checkbox' },
      ],
    },
  ],
}

export default Applications
```

### 2. Register Collection

Update `payload.config.ts`:

```typescript
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import Applications from './collections/Applications'

export default buildConfig({
  collections: [
    Applications,
    // ... other collections
  ],
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI!,
    },
  }),
  // ... other config
})
```

### 3. Start Development Server

```bash
npm run dev
```

## Verify Installation

### Admin Panel

1. Navigate to `http://localhost:3000/admin`
2. Login with admin credentials
3. Click "Applications" in sidebar
4. Create a test application

### REST API

```bash
# Create application
curl -X POST http://localhost:3000/api/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "businessSnapshot": {
      "businessName": "Test Company",
      "contactEmail": "test@example.com"
    },
    "applicationData": {"formField1": "value1"}
  }'

# List applications
curl http://localhost:3000/api/applications \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Local API (Server-side)

```typescript
import { getPayload } from 'payload'

const payload = await getPayload({ config })

// Create application
const application = await payload.create({
  collection: 'applications',
  data: {
    businessSnapshot: {
      businessName: 'Test Company',
      contactEmail: 'test@example.com',
    },
    applicationData: { formField1: 'value1' },
  },
})

// Query applications
const applications = await payload.find({
  collection: 'applications',
  where: {
    applicationStatus: { equals: 'draft' },
  },
})
```

## Testing

### Run Tests

```bash
npm test
```

### Test File Location

```
tests/
├── collections/
│   └── Applications.test.ts
└── integration/
    └── applications-api.test.ts
```

## Common Tasks

### Update Application Status

```typescript
await payload.update({
  collection: 'applications',
  id: applicationId,
  data: {
    applicationStatus: 'submitted',
  },
})
```

### Assign Reviewer (Admin)

```typescript
await payload.update({
  collection: 'applications',
  id: applicationId,
  data: {
    applicationStatus: 'under_review',
    review: {
      reviewer: userId,
      startedAt: new Date().toISOString(),
    },
  },
})
```

### Issue Certificate

```typescript
await payload.update({
  collection: 'applications',
  id: applicationId,
  data: {
    applicationStatus: 'certified',
    certification: {
      certificateId: `CERT-${Date.now()}`,
      complianceLevel: 'standard',
      validFrom: new Date().toISOString(),
      validTill: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      isPublic: true,
    },
  },
})
```

## Application Submission API

### HinduComplianceApplicationForm

The system provides a public API endpoint for businesses to submit certification applications.

#### Install Zod Dependency

```bash
npm install zod
```

#### Form Structure

The application form has 5 sections:

| Section | Required Fields | Optional Fields |
|---------|----------------|-----------------|
| `businessDetails` | businessName, businessType, contactEmail | legalName, category, country, state, city, website |
| `governance` | hasNonHinduInvestors | investorDisclosure*, decisionMakingProcess |
| `ethicsCompliance` | followsAhimsaPrinciples, usesAnimalTesting, meatAlcoholInvolvement | environmentalImpactStatement |
| `laborAndFinance` | fairWagePolicy, donationsCharityTransparency | debtInterestCompliance |
| `declarations` | agreesToDharmaStandards, truthDeclaration, signatureName | submittedAt (auto) |

*`investorDisclosure` is required when `hasNonHinduInvestors` is `true`

#### Submit Application

**Endpoint**: `POST /api/applications/apply`

```bash
curl -X POST http://localhost:3000/api/applications/apply \
  -H "Content-Type: application/json" \
  -d '{
    "businessDetails": {
      "businessName": "Vedic Foods Pvt Ltd",
      "legalName": "Vedic Foods Private Limited",
      "businessType": "Company",
      "category": "Food Processing",
      "country": "India",
      "state": "Maharashtra",
      "city": "Mumbai",
      "website": "https://vedicfoods.com",
      "contactEmail": "applications@vedicfoods.com"
    },
    "governance": {
      "hasNonHinduInvestors": false,
      "decisionMakingProcess": "Board of Hindu directors with dharmic values"
    },
    "ethicsCompliance": {
      "followsAhimsaPrinciples": true,
      "usesAnimalTesting": false,
      "meatAlcoholInvolvement": "None",
      "environmentalImpactStatement": "Zero waste manufacturing with solar power"
    },
    "laborAndFinance": {
      "fairWagePolicy": true,
      "debtInterestCompliance": "No usurious lending practices",
      "donationsCharityTransparency": true
    },
    "declarations": {
      "agreesToDharmaStandards": true,
      "truthDeclaration": true,
      "signatureName": "Rajesh Sharma"
    }
  }'
```

#### Response (Success - 201)

```json
{
  "success": true,
  "message": "Application submitted successfully",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "applicationStatus": "submitted",
    "businessSnapshot": {
      "businessName": "Vedic Foods Pvt Ltd",
      "contactEmail": "applications@vedicfoods.com"
    },
    "createdAt": "2025-12-25T10:30:00.000Z"
  }
}
```

#### Response (Validation Error - 400)

```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    { "path": ["businessDetails", "businessName"], "message": "Required" },
    { "path": ["declarations", "agreesToDharmaStandards"], "message": "Must agree to Dharma standards" }
  ]
}
```

#### Enums

**businessType**:
- `Company` | `Product` | `Service` | `Temple` | `NGO`

**meatAlcoholInvolvement**:
- `None` | `Sells` | `Manufactures` | `Distributes`

### Project Structure (with Form API)

```
src/
├── collections/
│   └── Applications.ts      # Payload collection
├── forms/
│   ├── types.ts             # HinduComplianceApplicationForm interface
│   └── validation.ts        # Zod validation schema
├── app/
│   └── api/
│       └── applications/
│           └── apply/
│               └── route.ts # POST /api/applications/apply
tests/
├── collections/
│   └── Applications.test.ts
├── forms/
│   └── validation.test.ts
└── integration/
    └── applications-api.test.ts
```

## Next Steps

1. **Add access control**: Implement granular permissions based on user roles
2. **Add hooks**: Implement status transition validations and side effects
3. **Add email notifications**: Notify applicants on status changes
4. **Add dashboard**: Create admin dashboard for application metrics
5. **Add certificate generation**: Generate PDF certificates on approval
