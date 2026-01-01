# Implementation Plan: HinduComplianceApplicationForm

**Branch**: `001-payload-applications-collection` | **Date**: 2025-12-25 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-payload-applications-collection/spec.md`

## Summary

Implement a TypeScript interface `HinduComplianceApplicationForm` that structures the business certification application form data, along with Zod validation schema and a Next.js API route for submission. This extends the existing Payload CMS Applications collection by providing a typed, validated form schema for the `applicationData` JSON field.

## Technical Context

**Language/Version**: TypeScript ^5.x with strict mode
**Runtime**: Bun (compatible with Node.js APIs)
**Primary Dependencies**: Payload CMS ^3.x, Next.js 15+, Zod ^3.x (validation)
**Storage**: PostgreSQL via @payloadcms/db-postgres (existing)
**Testing**: Vitest ^1.x (existing)
**Target Platform**: Server-side (Next.js API routes)
**Project Type**: Web application (backend API)
**Performance Goals**: <200ms API response time for form submission
**Constraints**: Must use Payload Local API, Bun-compatible validation library
**Scale/Scope**: Single API endpoint, 1 TypeScript interface, 1 validation schema

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Status | Notes |
|------|--------|-------|
| Type Safety | PASS | TypeScript interface with Zod runtime validation |
| Test-First | PASS | Tests will be written before implementation |
| Integration | PASS | Uses existing Payload CMS Applications collection |
| Simplicity | PASS | Single interface, single validation schema, single API route |

## Project Structure

### Documentation (this feature)

```text
specs/001-payload-applications-collection/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (OpenAPI spec)
└── tasks.md             # Phase 2 output (already exists - will be extended)
```

### Source Code (repository root)

```text
src/
├── collections/
│   └── Applications.ts      # Existing Payload collection
├── forms/
│   ├── types.ts             # HinduComplianceApplicationForm interface
│   └── validation.ts        # Zod validation schema
├── app/
│   └── api/
│       └── applications/
│           └── apply/
│               └── route.ts # POST /api/applications/apply
└── access/
    └── isAdmin.ts           # Existing access control

tests/
├── forms/
│   ├── types.test.ts        # Interface structure tests
│   └── validation.test.ts   # Zod validation tests
└── integration/
    └── applications-apply.test.ts  # API endpoint tests
```

**Structure Decision**: Extends existing single-project structure with new `forms/` directory for form types and validation, and Next.js App Router API route structure.

## Complexity Tracking

> No constitution violations identified.

## Implementation Phases

### Phase 1: TypeScript Interface & Types (Foundation)

**Goal**: Create strongly-typed interface for the application form.

| Task | File | Description |
|------|------|-------------|
| 1.1 | `src/forms/types.ts` | Create `HinduComplianceApplicationForm` interface with all 5 sections |
| 1.2 | `src/forms/types.ts` | Add `BusinessType` and `MeatAlcoholInvolvement` enum types |
| 1.3 | `tests/forms/types.test.ts` | Write type structure validation tests |

**Deliverable**: Type-safe interface exported from `src/forms/types.ts`

### Phase 2: Zod Validation Schema

**Goal**: Create runtime validation that mirrors the TypeScript interface.

| Task | File | Description |
|------|------|-------------|
| 2.1 | `package.json` | Add Zod dependency (`zod ^3.x`) |
| 2.2 | `src/forms/validation.ts` | Create base section schemas (businessDetails, governance, etc.) |
| 2.3 | `src/forms/validation.ts` | Add conditional validation for `investorDisclosure` |
| 2.4 | `src/forms/validation.ts` | Add validation that `agreesToDharmaStandards` and `truthDeclaration` must be true |
| 2.5 | `tests/forms/validation.test.ts` | Write validation tests for required fields |
| 2.6 | `tests/forms/validation.test.ts` | Write validation tests for conditional fields |
| 2.7 | `tests/forms/validation.test.ts` | Write validation tests for enum values |

**Deliverable**: Zod schema that validates form data and infers TypeScript types

### Phase 3: Next.js API Route

**Goal**: Create POST endpoint that validates and stores application data.

| Task | File | Description |
|------|------|-------------|
| 3.1 | `src/app/api/applications/apply/route.ts` | Create route file with POST handler |
| 3.2 | `src/app/api/applications/apply/route.ts` | Parse request body and validate with Zod |
| 3.3 | `src/app/api/applications/apply/route.ts` | Auto-populate `submittedAt` timestamp |
| 3.4 | `src/app/api/applications/apply/route.ts` | Extract `businessSnapshot` from form data |
| 3.5 | `src/app/api/applications/apply/route.ts` | Map `businessType` to Payload `category` enum |
| 3.6 | `src/app/api/applications/apply/route.ts` | Create application via Payload Local API |
| 3.7 | `src/app/api/applications/apply/route.ts` | Set payment placeholder `{ status: 'pending', amount: 0 }` |
| 3.8 | `src/app/api/applications/apply/route.ts` | Return structured response with application ID |

**Deliverable**: Working `POST /api/applications/apply` endpoint

### Phase 4: Integration Testing

**Goal**: Verify end-to-end functionality.

| Task | File | Description |
|------|------|-------------|
| 4.1 | `tests/integration/applications-apply.test.ts` | Test successful submission with valid data |
| 4.2 | `tests/integration/applications-apply.test.ts` | Test validation error responses |
| 4.3 | `tests/integration/applications-apply.test.ts` | Test businessSnapshot population |
| 4.4 | `tests/integration/applications-apply.test.ts` | Test conditional `investorDisclosure` validation |
| 4.5 | `tests/integration/applications-apply.test.ts` | Test that `submittedAt` is auto-populated |

**Deliverable**: All tests passing, API endpoint production-ready

## Data Flow

```
Client POST /api/applications/apply
         │
         ▼
┌─────────────────────────────────────┐
│  1. Parse JSON body                 │
│  2. Validate with Zod schema        │
│  3. Auto-fill submittedAt           │
└─────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  4. Extract businessSnapshot:       │
│     - businessName                  │
│     - legalName                     │
│     - category (from businessType)  │
│     - country                       │
│     - website                       │
│     - contactEmail                  │
└─────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  5. Create Payload document:        │
│     applicationStatus: "submitted"  │
│     applicationData: <full form>    │
│     businessSnapshot: <extracted>   │
│     payment: { status: "pending" }  │
└─────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  6. Return success response:        │
│     { success: true, data: {...} }  │
└─────────────────────────────────────┘
```

## Category Mapping

| Form businessType | Payload category |
|-------------------|------------------|
| Company | services |
| Product | manufacturing |
| Service | services |
| Temple | other |
| NGO | other |

## Success Criteria

- [ ] TypeScript interface compiles with strict mode
- [ ] Zod schema validates all required fields correctly
- [ ] Conditional validation works for `investorDisclosure`
- [ ] API endpoint returns 201 on valid submission
- [ ] API endpoint returns 400 with detailed errors on validation failure
- [ ] Application data stored correctly in Payload CMS
- [ ] businessSnapshot populated from form data
- [ ] All tests pass (unit + integration)

## Dependencies

**New**:
- `zod ^3.x` - Runtime validation library

**Existing** (no changes needed):
- Payload CMS ^3.x
- Next.js 15+
- TypeScript ^5.x
- Vitest ^1.x
- PostgreSQL (via @payloadcms/db-postgres)
