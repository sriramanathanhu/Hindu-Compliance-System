/**
 * Applications Collection Tests
 *
 * Tests for schema validation, field requirements, default values,
 * and access control for the Applications collection.
 *
 * Test Categories:
 * - US1: Business submission flow (businessSnapshot, applicationData, status defaults)
 * - US2: Admin review workflow (review group access control)
 * - US3: Payment processing (payment group validation)
 * - US4: Certificate issuance (certification group validation)
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import Applications from '../../src/collections/Applications'
import type { CollectionConfig, Field, GroupField, SelectField } from 'payload'

// Helper to find a field by name in the collection config
function findField(fields: Field[], name: string): Field | undefined {
  return fields.find((f) => 'name' in f && f.name === name)
}

// Helper to find nested field in a group
function findGroupField(groupField: GroupField, fieldName: string): Field | undefined {
  return groupField.fields.find((f) => 'name' in f && f.name === fieldName)
}

describe('Applications Collection', () => {
  // ==========================================================================
  // US1: Business Submits Application
  // ==========================================================================
  describe('US1: Business Submission Flow', () => {
    // T012: Schema validation test for businessSnapshot required fields
    describe('T012: businessSnapshot group validation', () => {
      it('should have businessSnapshot group field', () => {
        const businessSnapshot = findField(Applications.fields, 'businessSnapshot')
        expect(businessSnapshot).toBeDefined()
        expect(businessSnapshot?.type).toBe('group')
      })

      it('should have businessName as required field', () => {
        const businessSnapshot = findField(Applications.fields, 'businessSnapshot') as GroupField
        expect(businessSnapshot).toBeDefined()

        const businessName = findGroupField(businessSnapshot, 'businessName')
        expect(businessName).toBeDefined()
        expect(businessName?.type).toBe('text')
        expect('required' in businessName! && businessName.required).toBe(true)
      })

      it('should have contactEmail as required email field', () => {
        const businessSnapshot = findField(Applications.fields, 'businessSnapshot') as GroupField
        expect(businessSnapshot).toBeDefined()

        const contactEmail = findGroupField(businessSnapshot, 'contactEmail')
        expect(contactEmail).toBeDefined()
        expect(contactEmail?.type).toBe('email')
        expect('required' in contactEmail! && contactEmail.required).toBe(true)
      })

      it('should have optional legalName field', () => {
        const businessSnapshot = findField(Applications.fields, 'businessSnapshot') as GroupField
        expect(businessSnapshot).toBeDefined()

        const legalName = findGroupField(businessSnapshot, 'legalName')
        expect(legalName).toBeDefined()
        expect(legalName?.type).toBe('text')
        expect('required' in legalName! ? legalName.required : false).toBe(false)
      })

      it('should have category select field with valid options', () => {
        const businessSnapshot = findField(Applications.fields, 'businessSnapshot') as GroupField
        expect(businessSnapshot).toBeDefined()

        const category = findGroupField(businessSnapshot, 'category') as SelectField
        expect(category).toBeDefined()
        expect(category?.type).toBe('select')
        expect(category.options).toBeDefined()
        expect(Array.isArray(category.options)).toBe(true)
        expect(category.options.length).toBeGreaterThan(0)
      })

      it('should have country text field', () => {
        const businessSnapshot = findField(Applications.fields, 'businessSnapshot') as GroupField
        expect(businessSnapshot).toBeDefined()

        const country = findGroupField(businessSnapshot, 'country')
        expect(country).toBeDefined()
        expect(country?.type).toBe('text')
      })

      it('should have website text field', () => {
        const businessSnapshot = findField(Applications.fields, 'businessSnapshot') as GroupField
        expect(businessSnapshot).toBeDefined()

        const website = findGroupField(businessSnapshot, 'website')
        expect(website).toBeDefined()
        expect(website?.type).toBe('text')
      })
    })

    // T013: Schema validation test for applicationData required JSON field
    describe('T013: applicationData field validation', () => {
      it('should have applicationData field', () => {
        const applicationData = findField(Applications.fields, 'applicationData')
        expect(applicationData).toBeDefined()
      })

      it('should be a JSON type field', () => {
        const applicationData = findField(Applications.fields, 'applicationData')
        expect(applicationData?.type).toBe('json')
      })

      it('should be required', () => {
        const applicationData = findField(Applications.fields, 'applicationData')
        expect(applicationData).toBeDefined()
        expect('required' in applicationData! && applicationData.required).toBe(true)
      })
    })

    // T014: Default value test for applicationStatus='draft'
    describe('T014: applicationStatus default value', () => {
      it('should have applicationStatus field', () => {
        const applicationStatus = findField(Applications.fields, 'applicationStatus')
        expect(applicationStatus).toBeDefined()
      })

      it('should be a select type field', () => {
        const applicationStatus = findField(Applications.fields, 'applicationStatus')
        expect(applicationStatus?.type).toBe('select')
      })

      it('should have default value of draft', () => {
        const applicationStatus = findField(Applications.fields, 'applicationStatus') as SelectField
        expect(applicationStatus).toBeDefined()
        expect(applicationStatus.defaultValue).toBe('draft')
      })

      it('should have all 9 status options', () => {
        const applicationStatus = findField(Applications.fields, 'applicationStatus') as SelectField
        expect(applicationStatus).toBeDefined()
        expect(Array.isArray(applicationStatus.options)).toBe(true)

        const expectedValues = [
          'draft',
          'submitted',
          'paid',
          'under_review',
          'more_info_requested',
          'approved',
          'rejected',
          'certified',
          'expired',
        ]

        const actualValues = applicationStatus.options.map((opt) =>
          typeof opt === 'string' ? opt : opt.value
        )

        expectedValues.forEach((value) => {
          expect(actualValues).toContain(value)
        })
      })

      it('should be required', () => {
        const applicationStatus = findField(Applications.fields, 'applicationStatus')
        expect(applicationStatus).toBeDefined()
        expect('required' in applicationStatus! && applicationStatus.required).toBe(true)
      })
    })
  })

  // ==========================================================================
  // US2: Admin Reviews Application
  // ==========================================================================
  describe('US2: Admin Review Workflow', () => {
    // T021: Access control test for admin-only review group fields
    describe('T021: Review group access control', () => {
      it('should have review group field', () => {
        const review = findField(Applications.fields, 'review')
        expect(review).toBeDefined()
        expect(review?.type).toBe('group')
      })

      it('should have access control on review group', () => {
        const review = findField(Applications.fields, 'review') as GroupField
        expect(review).toBeDefined()
        expect(review.access).toBeDefined()
        expect(review.access?.read).toBeDefined()
        expect(review.access?.update).toBeDefined()
      })
    })

    // T022: Access control test verifying non-admin cannot read review fields
    describe('T022: Non-admin access restriction', () => {
      it('should deny access to non-admin users for reading review group', () => {
        const review = findField(Applications.fields, 'review') as GroupField
        expect(review).toBeDefined()
        expect(review.access?.read).toBeDefined()

        // Test with no user
        const resultNoUser = (review.access?.read as any)({ req: { user: null } })
        expect(resultNoUser).toBe(false)

        // Test with non-admin user
        const resultNonAdmin = (review.access?.read as any)({
          req: { user: { roles: ['user'] } },
        })
        expect(resultNonAdmin).toBe(false)
      })

      it('should deny access to non-admin users for updating review group', () => {
        const review = findField(Applications.fields, 'review') as GroupField
        expect(review).toBeDefined()
        expect(review.access?.update).toBeDefined()

        // Test with no user
        const resultNoUser = (review.access?.update as any)({ req: { user: null } })
        expect(resultNoUser).toBe(false)

        // Test with non-admin user
        const resultNonAdmin = (review.access?.update as any)({
          req: { user: { roles: ['user'] } },
        })
        expect(resultNonAdmin).toBe(false)
      })

      it('should allow access to admin users', () => {
        const review = findField(Applications.fields, 'review') as GroupField
        expect(review).toBeDefined()

        // Test with admin user (roles array)
        const resultAdmin = (review.access?.read as any)({
          req: { user: { roles: ['admin'] } },
        })
        expect(resultAdmin).toBe(true)

        // Test with admin user (role string)
        const resultAdminRole = (review.access?.read as any)({
          req: { user: { role: 'admin' } },
        })
        expect(resultAdminRole).toBe(true)
      })
    })

    // T023: Schema validation test for reviewer relationship to users
    describe('T023: Reviewer relationship field', () => {
      it('should have reviewer relationship field in review group', () => {
        const review = findField(Applications.fields, 'review') as GroupField
        expect(review).toBeDefined()

        const reviewer = findGroupField(review, 'reviewer')
        expect(reviewer).toBeDefined()
        expect(reviewer?.type).toBe('relationship')
      })

      it('should have relationTo set to users', () => {
        const review = findField(Applications.fields, 'review') as GroupField
        expect(review).toBeDefined()

        const reviewer = findGroupField(review, 'reviewer') as any
        expect(reviewer).toBeDefined()
        expect(reviewer.relationTo).toBe('users')
      })

      it('should have startedAt date field', () => {
        const review = findField(Applications.fields, 'review') as GroupField
        expect(review).toBeDefined()

        const startedAt = findGroupField(review, 'startedAt')
        expect(startedAt).toBeDefined()
        expect(startedAt?.type).toBe('date')
      })

      it('should have completedAt date field', () => {
        const review = findField(Applications.fields, 'review') as GroupField
        expect(review).toBeDefined()

        const completedAt = findGroupField(review, 'completedAt')
        expect(completedAt).toBeDefined()
        expect(completedAt?.type).toBe('date')
      })

      it('should have internalNotes textarea field', () => {
        const review = findField(Applications.fields, 'review') as GroupField
        expect(review).toBeDefined()

        const internalNotes = findGroupField(review, 'internalNotes')
        expect(internalNotes).toBeDefined()
        expect(internalNotes?.type).toBe('textarea')
      })

      it('should have decisionReason textarea field', () => {
        const review = findField(Applications.fields, 'review') as GroupField
        expect(review).toBeDefined()

        const decisionReason = findGroupField(review, 'decisionReason')
        expect(decisionReason).toBeDefined()
        expect(decisionReason?.type).toBe('textarea')
      })
    })

    // Additional tests for infoRequests array
    describe('infoRequests array field', () => {
      it('should have infoRequests array field', () => {
        const infoRequests = findField(Applications.fields, 'infoRequests')
        expect(infoRequests).toBeDefined()
        expect(infoRequests?.type).toBe('array')
      })

      it('should have message textarea field in infoRequests', () => {
        const infoRequests = findField(Applications.fields, 'infoRequests') as any
        expect(infoRequests).toBeDefined()

        const message = infoRequests.fields.find((f: any) => f.name === 'message')
        expect(message).toBeDefined()
        expect(message?.type).toBe('textarea')
      })

      it('should have requestedAt date field in infoRequests', () => {
        const infoRequests = findField(Applications.fields, 'infoRequests') as any
        expect(infoRequests).toBeDefined()

        const requestedAt = infoRequests.fields.find((f: any) => f.name === 'requestedAt')
        expect(requestedAt).toBeDefined()
        expect(requestedAt?.type).toBe('date')
      })

      it('should have respondedAt date field in infoRequests', () => {
        const infoRequests = findField(Applications.fields, 'infoRequests') as any
        expect(infoRequests).toBeDefined()

        const respondedAt = infoRequests.fields.find((f: any) => f.name === 'respondedAt')
        expect(respondedAt).toBeDefined()
        expect(respondedAt?.type).toBe('date')
      })

      it('should have visibleToBusiness checkbox with default true', () => {
        const infoRequests = findField(Applications.fields, 'infoRequests') as any
        expect(infoRequests).toBeDefined()

        const visibleToBusiness = infoRequests.fields.find(
          (f: any) => f.name === 'visibleToBusiness'
        )
        expect(visibleToBusiness).toBeDefined()
        expect(visibleToBusiness?.type).toBe('checkbox')
        expect(visibleToBusiness?.defaultValue).toBe(true)
      })
    })
  })

  // ==========================================================================
  // US3: Payment Processing
  // ==========================================================================
  describe('US3: Payment Processing', () => {
    // T032: Schema validation test for payment.provider select options
    describe('T032: Payment provider select options', () => {
      it('should have payment group field', () => {
        const payment = findField(Applications.fields, 'payment')
        expect(payment).toBeDefined()
        expect(payment?.type).toBe('group')
      })

      it('should have provider select field with stripe and razorpay options', () => {
        const payment = findField(Applications.fields, 'payment') as GroupField
        expect(payment).toBeDefined()

        const provider = findGroupField(payment, 'provider') as SelectField
        expect(provider).toBeDefined()
        expect(provider?.type).toBe('select')

        const providerValues = provider.options.map((opt) =>
          typeof opt === 'string' ? opt : opt.value
        )
        expect(providerValues).toContain('stripe')
        expect(providerValues).toContain('razorpay')
      })
    })

    // T033: Schema validation test for payment.status select options
    describe('T033: Payment status select options', () => {
      it('should have status select field with pending, paid, failed options', () => {
        const payment = findField(Applications.fields, 'payment') as GroupField
        expect(payment).toBeDefined()

        const status = findGroupField(payment, 'status') as SelectField
        expect(status).toBeDefined()
        expect(status?.type).toBe('select')

        const statusValues = status.options.map((opt) =>
          typeof opt === 'string' ? opt : opt.value
        )
        expect(statusValues).toContain('pending')
        expect(statusValues).toContain('paid')
        expect(statusValues).toContain('failed')
      })
    })

    // Additional payment field tests
    describe('Payment group field validation', () => {
      it('should have transactionId text field', () => {
        const payment = findField(Applications.fields, 'payment') as GroupField
        expect(payment).toBeDefined()

        const transactionId = findGroupField(payment, 'transactionId')
        expect(transactionId).toBeDefined()
        expect(transactionId?.type).toBe('text')
      })

      it('should have amount number field', () => {
        const payment = findField(Applications.fields, 'payment') as GroupField
        expect(payment).toBeDefined()

        const amount = findGroupField(payment, 'amount')
        expect(amount).toBeDefined()
        expect(amount?.type).toBe('number')
      })

      it('should have currency text field', () => {
        const payment = findField(Applications.fields, 'payment') as GroupField
        expect(payment).toBeDefined()

        const currency = findGroupField(payment, 'currency')
        expect(currency).toBeDefined()
        expect(currency?.type).toBe('text')
      })

      it('should have paidAt date field', () => {
        const payment = findField(Applications.fields, 'payment') as GroupField
        expect(payment).toBeDefined()

        const paidAt = findGroupField(payment, 'paidAt')
        expect(paidAt).toBeDefined()
        expect(paidAt?.type).toBe('date')
      })
    })
  })

  // ==========================================================================
  // US4: Certificate Issuance
  // ==========================================================================
  describe('US4: Certificate Issuance', () => {
    // T041: Schema validation test for certification.complianceLevel select options
    describe('T041: Certification complianceLevel select options', () => {
      it('should have certification group field', () => {
        const certification = findField(Applications.fields, 'certification')
        expect(certification).toBeDefined()
        expect(certification?.type).toBe('group')
      })

      it('should have complianceLevel select field with all options', () => {
        const certification = findField(Applications.fields, 'certification') as GroupField
        expect(certification).toBeDefined()

        const complianceLevel = findGroupField(certification, 'complianceLevel') as SelectField
        expect(complianceLevel).toBeDefined()
        expect(complianceLevel?.type).toBe('select')

        const levelValues = complianceLevel.options.map((opt) =>
          typeof opt === 'string' ? opt : opt.value
        )
        expect(levelValues).toContain('basic')
        expect(levelValues).toContain('standard')
        expect(levelValues).toContain('advanced')
        expect(levelValues).toContain('premium')
      })
    })

    // T042: Schema validation test for certification date fields
    describe('T042: Certification date fields', () => {
      it('should have validFrom date field', () => {
        const certification = findField(Applications.fields, 'certification') as GroupField
        expect(certification).toBeDefined()

        const validFrom = findGroupField(certification, 'validFrom')
        expect(validFrom).toBeDefined()
        expect(validFrom?.type).toBe('date')
      })

      it('should have validTill date field', () => {
        const certification = findField(Applications.fields, 'certification') as GroupField
        expect(certification).toBeDefined()

        const validTill = findGroupField(certification, 'validTill')
        expect(validTill).toBeDefined()
        expect(validTill?.type).toBe('date')
      })
    })

    // Additional certification field tests
    describe('Certification group field validation', () => {
      it('should have certificateId text field', () => {
        const certification = findField(Applications.fields, 'certification') as GroupField
        expect(certification).toBeDefined()

        const certificateId = findGroupField(certification, 'certificateId')
        expect(certificateId).toBeDefined()
        expect(certificateId?.type).toBe('text')
      })

      it('should have isPublic checkbox field', () => {
        const certification = findField(Applications.fields, 'certification') as GroupField
        expect(certification).toBeDefined()

        const isPublic = findGroupField(certification, 'isPublic')
        expect(isPublic).toBeDefined()
        expect(isPublic?.type).toBe('checkbox')
      })
    })
  })

  // ==========================================================================
  // US5: Owner Details and Identity Verification
  // ==========================================================================
  describe('US5: Owner Details and Identity Verification', () => {
    describe('ownerDetails group validation', () => {
      it('should have ownerDetails group field', () => {
        const ownerDetails = findField(Applications.fields, 'ownerDetails')
        expect(ownerDetails).toBeDefined()
        expect(ownerDetails?.type).toBe('group')
      })

      it('should have ownerName text field', () => {
        const ownerDetails = findField(Applications.fields, 'ownerDetails') as GroupField
        expect(ownerDetails).toBeDefined()

        const ownerName = findGroupField(ownerDetails, 'ownerName')
        expect(ownerName).toBeDefined()
        expect(ownerName?.type).toBe('text')
        // Not required at DB level to allow migration of existing records
      })

      it('should have ownerGovIDType select field', () => {
        const ownerDetails = findField(Applications.fields, 'ownerDetails') as GroupField
        expect(ownerDetails).toBeDefined()

        const ownerGovIDType = findGroupField(ownerDetails, 'ownerGovIDType') as SelectField
        expect(ownerGovIDType).toBeDefined()
        expect(ownerGovIDType?.type).toBe('select')
        // Not required at DB level to allow migration of existing records
      })

      it('should have correct ownerGovIDType options', () => {
        const ownerDetails = findField(Applications.fields, 'ownerDetails') as GroupField
        expect(ownerDetails).toBeDefined()

        const ownerGovIDType = findGroupField(ownerDetails, 'ownerGovIDType') as SelectField
        expect(ownerGovIDType).toBeDefined()

        const idTypeValues = ownerGovIDType.options.map((opt) =>
          typeof opt === 'string' ? opt : opt.value
        )
        expect(idTypeValues).toContain('aadhaar')
        expect(idTypeValues).toContain('pan')
        expect(idTypeValues).toContain('passport')
        expect(idTypeValues).toContain('other')
      })

      it('should have ownerGovIDNumber text field', () => {
        const ownerDetails = findField(Applications.fields, 'ownerDetails') as GroupField
        expect(ownerDetails).toBeDefined()

        const ownerGovIDNumber = findGroupField(ownerDetails, 'ownerGovIDNumber')
        expect(ownerGovIDNumber).toBeDefined()
        expect(ownerGovIDNumber?.type).toBe('text')
        // Not required at DB level to allow migration of existing records
      })

      it('should have ownershipPercentage as number field with min/max', () => {
        const ownerDetails = findField(Applications.fields, 'ownerDetails') as GroupField
        expect(ownerDetails).toBeDefined()

        const ownershipPercentage = findGroupField(ownerDetails, 'ownershipPercentage') as any
        expect(ownershipPercentage).toBeDefined()
        expect(ownershipPercentage?.type).toBe('number')
        expect(ownershipPercentage?.min).toBe(0)
        expect(ownershipPercentage?.max).toBe(100)
      })
    })

    describe('ownerGovIDUpload relationship field', () => {
      it('should have ownerGovIDUpload field', () => {
        const ownerGovIDUpload = findField(Applications.fields, 'ownerGovIDUpload')
        expect(ownerGovIDUpload).toBeDefined()
        expect(ownerGovIDUpload?.type).toBe('relationship')
      })

      it('should relate to evidence collection', () => {
        const ownerGovIDUpload = findField(Applications.fields, 'ownerGovIDUpload') as any
        expect(ownerGovIDUpload).toBeDefined()
        expect(ownerGovIDUpload.relationTo).toBe('evidence')
      })

      it('should not be required at DB level (for migration compatibility)', () => {
        // NOTE: Required at form/API level, but not at DB level to allow
        // migration of existing records without data loss
        const ownerGovIDUpload = findField(Applications.fields, 'ownerGovIDUpload')
        expect(ownerGovIDUpload).toBeDefined()
        expect('required' in ownerGovIDUpload! ? ownerGovIDUpload.required : false).toBe(false)
      })
    })
  })

  // ==========================================================================
  // US6: Evidence Documents
  // ==========================================================================
  describe('US6: Evidence Documents', () => {
    describe('evidenceDocs relationship field', () => {
      it('should have evidenceDocs field', () => {
        const evidenceDocs = findField(Applications.fields, 'evidenceDocs')
        expect(evidenceDocs).toBeDefined()
        expect(evidenceDocs?.type).toBe('relationship')
      })

      it('should relate to evidence collection', () => {
        const evidenceDocs = findField(Applications.fields, 'evidenceDocs') as any
        expect(evidenceDocs).toBeDefined()
        expect(evidenceDocs.relationTo).toBe('evidence')
      })

      it('should allow multiple documents (hasMany)', () => {
        const evidenceDocs = findField(Applications.fields, 'evidenceDocs') as any
        expect(evidenceDocs).toBeDefined()
        expect(evidenceDocs.hasMany).toBe(true)
      })

      it('should not be required', () => {
        const evidenceDocs = findField(Applications.fields, 'evidenceDocs')
        expect(evidenceDocs).toBeDefined()
        expect('required' in evidenceDocs! ? evidenceDocs.required : false).toBe(false)
      })
    })
  })

  // ==========================================================================
  // US7: Declarations
  // ==========================================================================
  describe('US7: Declarations', () => {
    describe('declarations array field', () => {
      it('should have declarations array field', () => {
        const declarations = findField(Applications.fields, 'declarations')
        expect(declarations).toBeDefined()
        expect(declarations?.type).toBe('array')
      })

      it('should have declarationType required select field', () => {
        const declarations = findField(Applications.fields, 'declarations') as any
        expect(declarations).toBeDefined()

        const declarationType = declarations.fields.find(
          (f: any) => f.name === 'declarationType'
        )
        expect(declarationType).toBeDefined()
        expect(declarationType?.type).toBe('select')
        expect(declarationType?.required).toBe(true)
      })

      it('should have correct declarationType options', () => {
        const declarations = findField(Applications.fields, 'declarations') as any
        expect(declarations).toBeDefined()

        const declarationType = declarations.fields.find(
          (f: any) => f.name === 'declarationType'
        ) as SelectField
        expect(declarationType).toBeDefined()

        const typeValues = declarationType.options.map((opt) =>
          typeof opt === 'string' ? opt : opt.value
        )
        expect(typeValues).toContain('hindu_ownership')
        expect(typeValues).toContain('compliance_attestation')
        expect(typeValues).toContain('anti_discrimination')
        expect(typeValues).toContain('ethical_practices')
        expect(typeValues).toContain('other')
      })

      it('should have declarationText textarea field', () => {
        const declarations = findField(Applications.fields, 'declarations') as any
        expect(declarations).toBeDefined()

        const declarationText = declarations.fields.find(
          (f: any) => f.name === 'declarationText'
        )
        expect(declarationText).toBeDefined()
        expect(declarationText?.type).toBe('textarea')
      })

      it('should have agreedAt date field', () => {
        const declarations = findField(Applications.fields, 'declarations') as any
        expect(declarations).toBeDefined()

        const agreedAt = declarations.fields.find((f: any) => f.name === 'agreedAt')
        expect(agreedAt).toBeDefined()
        expect(agreedAt?.type).toBe('date')
      })

      it('should have agreedByName text field', () => {
        const declarations = findField(Applications.fields, 'declarations') as any
        expect(declarations).toBeDefined()

        const agreedByName = declarations.fields.find((f: any) => f.name === 'agreedByName')
        expect(agreedByName).toBeDefined()
        expect(agreedByName?.type).toBe('text')
      })

      it('should have declarationDocUpload relationship to evidence', () => {
        const declarations = findField(Applications.fields, 'declarations') as any
        expect(declarations).toBeDefined()

        const declarationDocUpload = declarations.fields.find(
          (f: any) => f.name === 'declarationDocUpload'
        )
        expect(declarationDocUpload).toBeDefined()
        expect(declarationDocUpload?.type).toBe('relationship')
        expect(declarationDocUpload?.relationTo).toBe('evidence')
      })
    })
  })

  // ==========================================================================
  // Collection Configuration Tests
  // ==========================================================================
  describe('Collection Configuration', () => {
    it('should have correct slug', () => {
      expect(Applications.slug).toBe('applications')
    })

    it('should have timestamps enabled', () => {
      expect(Applications.timestamps).toBe(true)
    })

    it('should use applicationStatus as title', () => {
      expect(Applications.admin?.useAsTitle).toBe('applicationStatus')
    })

    it('should have correct default columns', () => {
      expect(Applications.admin?.defaultColumns).toEqual([
        'applicationStatus',
        'createdAt',
      ])
    })
  })
})
