# Tasks: Payload CMS Applications Collection

**Input**: Design documents from `/specs/001-payload-applications-collection/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/applications-api.yaml, quickstart.md

**Tests**: Tests are included based on the testing strategy defined in research.md (three-tier testing approach).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Project Type**: Web backend (Payload CMS collection schema)
- **Collections**: `src/collections/`
- **Tests**: `tests/collections/`, `tests/integration/`
- **Config**: `payload.config.ts`, `tsconfig.json`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and Payload CMS setup

- [x] T001 Initialize Payload CMS project with `npx create-payload-app@latest` (PostgreSQL, TypeScript, blank template)
- [x] T002 [P] Configure environment variables in `.env` (DATABASE_URI for PostgreSQL, PAYLOAD_SECRET)
- [x] T003 [P] Configure TypeScript strict mode in `tsconfig.json`
- [x] T004 [P] Install Vitest and testing dependencies in `package.json`
- [x] T005 [P] Configure Vitest for ESM and TypeScript in `vitest.config.ts`
- [x] T006 Create directory structure: `src/collections/`, `tests/collections/`, `tests/integration/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core collection schema structure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T007 Create Applications collection file skeleton with slug and timestamps in `src/collections/Applications.ts`
- [x] T008 Implement applicationStatus select field with all 9 status options in `src/collections/Applications.ts`
- [x] T009 [P] Create isAdmin access control helper function in `src/access/isAdmin.ts`
- [x] T010 Register Applications collection in `payload.config.ts`
- [x] T011 Verify Payload CMS starts without TypeScript errors via `npm run dev`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Business Submits Application (Priority: P1) 🎯 MVP

**Goal**: As a business owner, I want to create a draft application, fill in my business information, submit it for review, and track its status through approval and certification.

**Independent Test**: Create an application via admin panel or API, verify businessSnapshot fields and applicationData are saved, verify status defaults to 'draft'

### Tests for User Story 1

- [x] T012 [P] [US1] Schema validation test for businessSnapshot required fields in `tests/collections/Applications.test.ts`
- [x] T013 [P] [US1] Schema validation test for applicationData required JSON field in `tests/collections/Applications.test.ts`
- [x] T014 [P] [US1] Default value test for applicationStatus='draft' in `tests/collections/Applications.test.ts`
- [x] T015 [P] [US1] Integration test for create application API endpoint in `tests/integration/applications-api.test.ts`

### Implementation for User Story 1

- [x] T016 [US1] Implement businessSnapshot group field with businessName, legalName, category, country, website, contactEmail in `src/collections/Applications.ts`
- [x] T017 [US1] Implement applicationData JSON field with required validation in `src/collections/Applications.ts`
- [x] T018 [US1] Configure admin panel display (useAsTitle, defaultColumns) in `src/collections/Applications.ts`
- [x] T019 [US1] Add inline documentation comments explaining business submission lifecycle in `src/collections/Applications.ts`
- [x] T020 [US1] Run tests for User Story 1 and verify all pass

**Checkpoint**: At this point, User Story 1 should be fully functional - businesses can create and submit applications

---

## Phase 4: User Story 2 - Admin Reviews Application (Priority: P2)

**Goal**: As a certification admin, I want to review submitted applications, request additional information, make approval decisions, and manage the review workflow.

**Independent Test**: As admin, view review fields on an application, assign reviewer, add internal notes, update status to under_review/approved/rejected

### Tests for User Story 2

- [x] T021 [P] [US2] Access control test for admin-only review group fields in `tests/collections/Applications.test.ts`
- [x] T022 [P] [US2] Access control test verifying non-admin cannot read review fields in `tests/collections/Applications.test.ts`
- [x] T023 [P] [US2] Schema validation test for reviewer relationship to users in `tests/collections/Applications.test.ts`
- [x] T024 [P] [US2] Integration test for admin updating review fields in `tests/integration/applications-api.test.ts`

### Implementation for User Story 2

- [x] T025 [US2] Implement review group field with admin-only access control in `src/collections/Applications.ts`
- [x] T026 [US2] Add reviewer relationship field (relationTo: 'users') in review group in `src/collections/Applications.ts`
- [x] T027 [US2] Add startedAt, completedAt date fields in review group in `src/collections/Applications.ts`
- [x] T028 [US2] Add internalNotes, decisionReason textarea fields in review group in `src/collections/Applications.ts`
- [x] T029 [US2] Implement infoRequests array field with message, requestedAt, respondedAt, visibleToBusiness in `src/collections/Applications.ts`
- [x] T030 [US2] Add inline documentation comments explaining admin review workflow in `src/collections/Applications.ts`
- [x] T031 [US2] Run tests for User Story 2 and verify all pass

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - admins can review applications

---

## Phase 5: User Story 3 - Payment Processing (Priority: P3)

**Goal**: As a business owner, I want to pay the application fee through Stripe or Razorpay and have my payment automatically tracked.

**Independent Test**: Update application with payment information, verify payment group fields store provider, transactionId, amount, currency, status, paidAt

### Tests for User Story 3

- [x] T032 [P] [US3] Schema validation test for payment.provider select options (stripe, razorpay) in `tests/collections/Applications.test.ts`
- [x] T033 [P] [US3] Schema validation test for payment.status select options (pending, paid, failed) in `tests/collections/Applications.test.ts`
- [x] T034 [P] [US3] Integration test for updating payment information in `tests/integration/applications-api.test.ts`

### Implementation for User Story 3

- [x] T035 [US3] Implement payment group field in `src/collections/Applications.ts`
- [x] T036 [US3] Add provider select field with stripe, razorpay options in payment group in `src/collections/Applications.ts`
- [x] T037 [US3] Add transactionId text, amount number, currency text fields in payment group in `src/collections/Applications.ts`
- [x] T038 [US3] Add status select (pending, paid, failed) and paidAt date fields in payment group in `src/collections/Applications.ts`
- [x] T039 [US3] Add inline documentation comments explaining payment tracking in `src/collections/Applications.ts`
- [x] T040 [US3] Run tests for User Story 3 and verify all pass

**Checkpoint**: All core user stories should now be independently functional

---

## Phase 6: User Story 4 - Certificate Issuance (Priority: P4)

**Goal**: As a certification admin, I want to issue certificates with validity periods and make them publicly visible or private as needed.

**Independent Test**: Update application with certification details, verify certificateId, complianceLevel, validFrom, validTill, isPublic fields are stored

### Tests for User Story 4

- [x] T041 [P] [US4] Schema validation test for certification.complianceLevel select options in `tests/collections/Applications.test.ts`
- [x] T042 [P] [US4] Schema validation test for certification date fields (validFrom, validTill) in `tests/collections/Applications.test.ts`
- [x] T043 [P] [US4] Integration test for issuing certificate and setting public visibility in `tests/integration/applications-api.test.ts`

### Implementation for User Story 4

- [x] T044 [US4] Implement certification group field in `src/collections/Applications.ts`
- [x] T045 [US4] Add certificateId text field in certification group in `src/collections/Applications.ts`
- [x] T046 [US4] Add complianceLevel select (basic, standard, advanced, premium) in certification group in `src/collections/Applications.ts`
- [x] T047 [US4] Add validFrom, validTill date fields in certification group in `src/collections/Applications.ts`
- [x] T048 [US4] Add isPublic checkbox field in certification group in `src/collections/Applications.ts`
- [x] T049 [US4] Add inline documentation comments explaining certificate issuance in `src/collections/Applications.ts`
- [x] T050 [US4] Run tests for User Story 4 and verify all pass

**Checkpoint**: All user stories should now be independently functional and testable

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, documentation, and quality improvements

- [x] T051 [P] Run full test suite and verify all tests pass via `npm test`
- [x] T052 [P] Run TypeScript compilation check via `npm run build` or `tsc --noEmit`
- [x] T053 [P] Verify Payload admin panel shows Applications collection correctly
- [x] T054 [P] Test complete application lifecycle: draft → submitted → paid → under_review → approved → certified
- [x] T055 [P] Validate API endpoints match contracts/applications-api.yaml specification
- [x] T056 Review and enhance inline code comments for production readability in `src/collections/Applications.ts`
- [x] T057 Run quickstart.md validation - follow all steps and verify they work
- [x] T058 Generate TypeScript types via `payload generate:types` and verify output

---

## Phase 8: HinduComplianceApplicationForm - TypeScript Interface & Types (Priority: P1) 🎯

**Goal**: Create strongly-typed TypeScript interface for the application form that structures the `applicationData` JSON field.

**Independent Test**: Compile TypeScript, verify interface exports correctly, run type tests

### Implementation for Phase 8

- [x] T059 [P] Create `src/forms/` directory structure
- [x] T060 Create `HinduComplianceApplicationForm` interface with all 5 sections in `src/forms/types.ts`
- [x] T061 Add `BusinessType` enum type (Company, Product, Service, Temple, NGO) in `src/forms/types.ts`
- [x] T062 Add `MeatAlcoholInvolvement` enum type (None, Sells, Manufactures, Distributes) in `src/forms/types.ts`
- [x] T063 [P] Write type structure validation tests in `tests/forms/types.test.ts`
- [x] T064 Verify TypeScript compiles with strict mode via `npx tsc --noEmit`

**Checkpoint**: Type-safe interface exported from `src/forms/types.ts`

---

## Phase 9: HinduComplianceApplicationForm - Zod Validation Schema (Priority: P2)

**Goal**: Create runtime validation schema that mirrors the TypeScript interface with conditional logic.

**Independent Test**: Run validation tests, verify required field enforcement, verify conditional `investorDisclosure` validation

### Implementation for Phase 9

- [x] T065 Add Zod dependency (`zod ^3.x`) in `package.json` via `npm install zod`
- [x] T066 Create `businessDetailsSchema` with required fields (businessName, businessType, contactEmail) in `src/forms/validation.ts`
- [x] T067 Create `governanceSchema` with conditional `investorDisclosure` validation in `src/forms/validation.ts`
- [x] T068 Create `ethicsComplianceSchema` with enum validation in `src/forms/validation.ts`
- [x] T069 Create `laborAndFinanceSchema` in `src/forms/validation.ts`
- [x] T070 Create `declarationsSchema` with `agreesToDharmaStandards` and `truthDeclaration` must be true validation in `src/forms/validation.ts`
- [x] T071 Compose `hinduComplianceApplicationFormSchema` from all section schemas in `src/forms/validation.ts`
- [x] T072 [P] Write validation tests for required fields in `tests/forms/validation.test.ts`
- [x] T073 [P] Write validation tests for conditional `investorDisclosure` field in `tests/forms/validation.test.ts`
- [x] T074 [P] Write validation tests for enum values (businessType, meatAlcoholInvolvement) in `tests/forms/validation.test.ts`
- [x] T075 [P] Write validation tests for declaration requirements (must be true) in `tests/forms/validation.test.ts`
- [x] T076 Run all validation tests and verify pass via `npm test`

**Checkpoint**: Zod schema validates form data and infers TypeScript types correctly

---

## Phase 10: HinduComplianceApplicationForm - Next.js API Route (Priority: P3)

**Goal**: Create POST endpoint that validates form data and stores application via Payload Local API.

**Independent Test**: POST valid form data, verify 201 response, verify application created with correct status and businessSnapshot

### Implementation for Phase 10

- [x] T077 Create `src/app/api/applications/apply/` directory structure
- [x] T078 Create route file with POST handler skeleton in `src/app/api/applications/apply/route.ts`
- [x] T079 Import and use Zod schema for request body validation in `src/app/api/applications/apply/route.ts`
- [x] T080 Implement auto-population of `submittedAt` timestamp in `src/app/api/applications/apply/route.ts`
- [x] T081 Implement `extractBusinessSnapshot` helper function to map form data to businessSnapshot fields in `src/app/api/applications/apply/route.ts`
- [x] T082 Implement `mapBusinessTypeToCategory` helper for businessType → Payload category enum mapping in `src/app/api/applications/apply/route.ts`
- [x] T083 Create application via Payload Local API with applicationStatus='submitted' in `src/app/api/applications/apply/route.ts`
- [x] T084 Set payment placeholder `{ status: 'pending', amount: 0 }` in `src/app/api/applications/apply/route.ts`
- [x] T085 Return structured success response with application ID in `src/app/api/applications/apply/route.ts`
- [x] T086 Implement validation error response (400) with Zod error details in `src/app/api/applications/apply/route.ts`
- [x] T087 Implement server error response (500) with error handling in `src/app/api/applications/apply/route.ts`

**Checkpoint**: Working `POST /api/applications/apply` endpoint

---

## Phase 11: HinduComplianceApplicationForm - Integration Testing (Priority: P4)

**Goal**: Verify end-to-end functionality of form submission API.

**Independent Test**: All integration tests pass, API matches OpenAPI contract

### Implementation for Phase 11

- [x] T088 [P] Write integration test for successful submission with valid data in `tests/integration/applications-apply.test.ts`
- [x] T089 [P] Write integration test for validation error responses in `tests/integration/applications-apply.test.ts`
- [x] T090 [P] Write integration test for businessSnapshot population from form data in `tests/integration/applications-apply.test.ts`
- [x] T091 [P] Write integration test for conditional `investorDisclosure` validation in `tests/integration/applications-apply.test.ts`
- [x] T092 [P] Write integration test for `submittedAt` auto-population in `tests/integration/applications-apply.test.ts`
- [x] T093 Run full test suite and verify all tests pass via `npm test`
- [x] T094 Validate API endpoint matches `contracts/applications-api.yaml` specification

**Checkpoint**: All tests passing, API endpoint production-ready

---

## Phase 12: HinduComplianceApplicationForm - Polish & Documentation

**Purpose**: Final validation and documentation updates

- [x] T095 [P] Run TypeScript compilation check via `npx tsc --noEmit`
- [x] T096 [P] Test complete form submission flow manually via curl or API client
- [x] T097 [P] Verify form data stored correctly in `applicationData` JSON field
- [x] T098 [P] Verify businessSnapshot populated correctly from form submission
- [x] T099 Add inline documentation comments in `src/forms/types.ts`
- [x] T100 Add inline documentation comments in `src/forms/validation.ts`
- [x] T101 Add inline documentation comments in `src/app/api/applications/apply/route.ts`
- [x] T102 Run quickstart.md validation - test Application Submission API section

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User stories can proceed in parallel (if staffed) or sequentially in priority order
- **Polish (Phase 7)**: Depends on all desired user stories being complete
- **HinduComplianceApplicationForm (Phases 8-12)**: Depend on Phase 7 completion
  - Phase 8 (Types) → Phase 9 (Validation) → Phase 10 (API Route) → Phase 11 (Integration Tests) → Phase 12 (Polish)
  - Types and tests can be written in parallel within each phase

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Shares collection file with US1 but independent fields
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Independent payment group
- **User Story 4 (P4)**: Can start after Foundational (Phase 2) - Independent certification group

### Within Each User Story

- Tests SHOULD be written first (TDD approach per research.md)
- Group fields implemented incrementally
- Core implementation before documentation
- Tests run to verify before marking story complete

### Parallel Opportunities

**Setup Phase (6 tasks, 4 parallelizable):**
- T002, T003, T004, T005 can run in parallel after T001

**Foundational Phase (5 tasks, 1 parallelizable):**
- T009 can run in parallel with other tasks

**User Story 1 (9 tasks, 4 parallelizable):**
- All test tasks (T012-T015) can run in parallel
- Implementation is sequential due to same file

**User Story 2 (11 tasks, 4 parallelizable):**
- All test tasks (T021-T024) can run in parallel
- Implementation is sequential due to same file

**User Story 3 (9 tasks, 3 parallelizable):**
- All test tasks (T032-T034) can run in parallel

**User Story 4 (10 tasks, 3 parallelizable):**
- All test tasks (T041-T043) can run in parallel

**Polish Phase (8 tasks, 5 parallelizable):**
- T051-T055 can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together:
Task: "T012 [P] [US1] Schema validation test for businessSnapshot required fields"
Task: "T013 [P] [US1] Schema validation test for applicationData required JSON field"
Task: "T014 [P] [US1] Default value test for applicationStatus='draft'"
Task: "T015 [P] [US1] Integration test for create application API endpoint"

# Then implement sequentially (same file):
Task: "T016 [US1] Implement businessSnapshot group field..."
Task: "T017 [US1] Implement applicationData JSON field..."
# ...etc
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (6 tasks)
2. Complete Phase 2: Foundational (5 tasks)
3. Complete Phase 3: User Story 1 (9 tasks)
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready - businesses can create applications!

**MVP Total: 20 tasks**

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready (11 tasks)
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo (Admins can review!)
4. Add User Story 3 → Test independently → Deploy/Demo (Payments tracked!)
5. Add User Story 4 → Test independently → Deploy/Demo (Certificates issued!)
6. Complete Polish → Production ready

### Single Developer Strategy

Sequential by priority:
1. Setup → Foundational → US1 → US2 → US3 → US4 → Polish

### Parallel Team Strategy

With multiple developers after Foundational phase:
- Developer A: User Story 1 (core business flow)
- Developer B: User Story 2 (admin review)
- Developer C: User Stories 3 + 4 (payment + certification)

---

## Task Summary

| Phase | Description | Task Count | Parallelizable |
|-------|-------------|------------|----------------|
| Phase 1 | Setup | 6 | 4 |
| Phase 2 | Foundational | 5 | 1 |
| Phase 3 | US1 - Business Submits | 9 | 4 |
| Phase 4 | US2 - Admin Reviews | 11 | 4 |
| Phase 5 | US3 - Payment | 9 | 3 |
| Phase 6 | US4 - Certificate | 10 | 3 |
| Phase 7 | Polish | 8 | 5 |
| Phase 8 | Form Types | 6 | 2 |
| Phase 9 | Form Validation | 12 | 4 |
| Phase 10 | API Route | 11 | 0 |
| Phase 11 | Integration Tests | 7 | 5 |
| Phase 12 | Form Polish | 8 | 4 |
| **Total** | | **102** | **39** |

### New Tasks (HinduComplianceApplicationForm): 44 tasks (T059-T102)

---

## Notes

- [P] tasks = different files, no dependencies on in-progress tasks
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- All tasks edit `src/collections/Applications.ts` - coordinate if parallel
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Access control uses `isAdmin` helper - test with admin and non-admin users

### HinduComplianceApplicationForm Notes

- Form types in `src/forms/types.ts` - export interface and enum types
- Validation in `src/forms/validation.ts` - Zod schemas with TypeScript inference
- API route in `src/app/api/applications/apply/route.ts` - Next.js App Router
- Data flow: Form → Zod validation → Payload Local API → applicationData + businessSnapshot
- Category mapping: businessType enum → Payload category enum (Company→services, Product→manufacturing, etc.)
- Payment placeholder: `{ status: 'pending', amount: 0 }` on submission
- `submittedAt` is auto-populated with current ISO timestamp
