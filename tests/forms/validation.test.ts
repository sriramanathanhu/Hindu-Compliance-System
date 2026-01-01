/**
 * Zod Validation Schema Tests
 *
 * These tests verify the runtime validation schemas for the HinduComplianceApplicationForm.
 * Tests cover:
 * - Required field enforcement
 * - Conditional validation (investorDisclosure)
 * - Enum value validation
 * - Declaration requirements (must be true)
 */

import { describe, it, expect } from 'vitest'
import {
  businessDetailsSchema,
  governanceSchema,
  ethicsComplianceSchema,
  laborAndFinanceSchema,
  declarationsSchema,
  hinduComplianceApplicationFormSchema,
  validateApplicationForm,
  formatValidationErrors,
  businessTypeValues,
  meatAlcoholInvolvementValues,
} from '../../src/forms/validation'

// ============================================================================
// T072: Required Field Validation Tests
// ============================================================================
describe('Required Field Validation', () => {
  describe('businessDetailsSchema', () => {
    it('should require businessName', () => {
      const result = businessDetailsSchema.safeParse({
        businessType: 'Company',
        contactEmail: 'test@example.com',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues.some((i) => i.path.includes('businessName'))).toBe(true)
      }
    })

    it('should require businessType', () => {
      const result = businessDetailsSchema.safeParse({
        businessName: 'Test Company',
        contactEmail: 'test@example.com',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues.some((i) => i.path.includes('businessType'))).toBe(true)
      }
    })

    it('should require contactEmail', () => {
      const result = businessDetailsSchema.safeParse({
        businessName: 'Test Company',
        businessType: 'Company',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues.some((i) => i.path.includes('contactEmail'))).toBe(true)
      }
    })

    it('should reject empty businessName', () => {
      const result = businessDetailsSchema.safeParse({
        businessName: '',
        businessType: 'Company',
        contactEmail: 'test@example.com',
      })
      expect(result.success).toBe(false)
    })

    it('should validate email format', () => {
      const result = businessDetailsSchema.safeParse({
        businessName: 'Test Company',
        businessType: 'Company',
        contactEmail: 'invalid-email',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues.some((i) => i.path.includes('contactEmail'))).toBe(true)
      }
    })

    it('should accept valid required fields', () => {
      const result = businessDetailsSchema.safeParse({
        businessName: 'Test Company',
        businessType: 'Company',
        contactEmail: 'test@example.com',
      })
      expect(result.success).toBe(true)
    })

    it('should accept all optional fields', () => {
      const result = businessDetailsSchema.safeParse({
        businessName: 'Test Company',
        legalName: 'Test Company Pvt Ltd',
        businessType: 'Company',
        category: 'Technology',
        country: 'India',
        state: 'Maharashtra',
        city: 'Mumbai',
        website: 'https://example.com',
        contactEmail: 'test@example.com',
      })
      expect(result.success).toBe(true)
    })

    it('should allow empty website', () => {
      const result = businessDetailsSchema.safeParse({
        businessName: 'Test Company',
        businessType: 'Company',
        contactEmail: 'test@example.com',
        website: '',
      })
      expect(result.success).toBe(true)
    })

    it('should validate website URL format when provided', () => {
      const result = businessDetailsSchema.safeParse({
        businessName: 'Test Company',
        businessType: 'Company',
        contactEmail: 'test@example.com',
        website: 'not-a-url',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('governanceSchema', () => {
    it('should require hasNonHinduInvestors', () => {
      const result = governanceSchema.safeParse({})
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(
          result.error.issues.some((i) => i.path.includes('hasNonHinduInvestors'))
        ).toBe(true)
      }
    })

    it('should accept hasNonHinduInvestors=false without disclosure', () => {
      const result = governanceSchema.safeParse({
        hasNonHinduInvestors: false,
      })
      expect(result.success).toBe(true)
    })
  })

  describe('ethicsComplianceSchema', () => {
    it('should require followsAhimsaPrinciples', () => {
      const result = ethicsComplianceSchema.safeParse({
        usesAnimalTesting: false,
        meatAlcoholInvolvement: 'None',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(
          result.error.issues.some((i) => i.path.includes('followsAhimsaPrinciples'))
        ).toBe(true)
      }
    })

    it('should require usesAnimalTesting', () => {
      const result = ethicsComplianceSchema.safeParse({
        followsAhimsaPrinciples: true,
        meatAlcoholInvolvement: 'None',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues.some((i) => i.path.includes('usesAnimalTesting'))).toBe(
          true
        )
      }
    })

    it('should require meatAlcoholInvolvement', () => {
      const result = ethicsComplianceSchema.safeParse({
        followsAhimsaPrinciples: true,
        usesAnimalTesting: false,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(
          result.error.issues.some((i) => i.path.includes('meatAlcoholInvolvement'))
        ).toBe(true)
      }
    })

    it('should accept valid required fields', () => {
      const result = ethicsComplianceSchema.safeParse({
        followsAhimsaPrinciples: true,
        usesAnimalTesting: false,
        meatAlcoholInvolvement: 'None',
      })
      expect(result.success).toBe(true)
    })
  })

  describe('laborAndFinanceSchema', () => {
    it('should require fairWagePolicy', () => {
      const result = laborAndFinanceSchema.safeParse({
        donationsCharityTransparency: true,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues.some((i) => i.path.includes('fairWagePolicy'))).toBe(true)
      }
    })

    it('should require donationsCharityTransparency', () => {
      const result = laborAndFinanceSchema.safeParse({
        fairWagePolicy: true,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(
          result.error.issues.some((i) => i.path.includes('donationsCharityTransparency'))
        ).toBe(true)
      }
    })

    it('should accept valid required fields', () => {
      const result = laborAndFinanceSchema.safeParse({
        fairWagePolicy: true,
        donationsCharityTransparency: true,
      })
      expect(result.success).toBe(true)
    })
  })

  describe('declarationsSchema', () => {
    it('should require signatureName', () => {
      const result = declarationsSchema.safeParse({
        agreesToDharmaStandards: true,
        truthDeclaration: true,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues.some((i) => i.path.includes('signatureName'))).toBe(true)
      }
    })

    it('should reject empty signatureName', () => {
      const result = declarationsSchema.safeParse({
        agreesToDharmaStandards: true,
        truthDeclaration: true,
        signatureName: '',
      })
      expect(result.success).toBe(false)
    })
  })
})

// ============================================================================
// T073: Conditional investorDisclosure Validation Tests
// ============================================================================
describe('Conditional investorDisclosure Validation', () => {
  it('should not require investorDisclosure when hasNonHinduInvestors is false', () => {
    const result = governanceSchema.safeParse({
      hasNonHinduInvestors: false,
    })
    expect(result.success).toBe(true)
  })

  it('should require investorDisclosure when hasNonHinduInvestors is true', () => {
    const result = governanceSchema.safeParse({
      hasNonHinduInvestors: true,
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(
        result.error.issues.some(
          (i) =>
            i.path.includes('investorDisclosure') &&
            i.message.includes('required when non-Hindu investors exist')
        )
      ).toBe(true)
    }
  })

  it('should reject empty investorDisclosure when hasNonHinduInvestors is true', () => {
    const result = governanceSchema.safeParse({
      hasNonHinduInvestors: true,
      investorDisclosure: '',
    })
    expect(result.success).toBe(false)
  })

  it('should reject whitespace-only investorDisclosure when hasNonHinduInvestors is true', () => {
    const result = governanceSchema.safeParse({
      hasNonHinduInvestors: true,
      investorDisclosure: '   ',
    })
    expect(result.success).toBe(false)
  })

  it('should accept valid investorDisclosure when hasNonHinduInvestors is true', () => {
    const result = governanceSchema.safeParse({
      hasNonHinduInvestors: true,
      investorDisclosure: '10% held by international investors',
    })
    expect(result.success).toBe(true)
  })

  it('should allow optional investorDisclosure when hasNonHinduInvestors is false', () => {
    const result = governanceSchema.safeParse({
      hasNonHinduInvestors: false,
      investorDisclosure: 'Some optional disclosure',
    })
    expect(result.success).toBe(true)
  })
})

// ============================================================================
// T074: Enum Value Validation Tests
// ============================================================================
describe('Enum Value Validation', () => {
  describe('businessType enum', () => {
    it('should accept all valid businessType values', () => {
      const validTypes = ['Company', 'Product', 'Service', 'Temple', 'NGO']
      validTypes.forEach((type) => {
        const result = businessDetailsSchema.safeParse({
          businessName: 'Test',
          businessType: type,
          contactEmail: 'test@example.com',
        })
        expect(result.success).toBe(true)
      })
    })

    it('should reject invalid businessType value', () => {
      const result = businessDetailsSchema.safeParse({
        businessName: 'Test',
        businessType: 'InvalidType',
        contactEmail: 'test@example.com',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues.some((i) => i.path.includes('businessType'))).toBe(true)
      }
    })

    it('should expose businessTypeValues for validation', () => {
      expect(businessTypeValues).toEqual(['Company', 'Product', 'Service', 'Temple', 'NGO'])
    })
  })

  describe('meatAlcoholInvolvement enum', () => {
    it('should accept all valid meatAlcoholInvolvement values', () => {
      const validLevels = ['None', 'Sells', 'Manufactures', 'Distributes']
      validLevels.forEach((level) => {
        const result = ethicsComplianceSchema.safeParse({
          followsAhimsaPrinciples: true,
          usesAnimalTesting: false,
          meatAlcoholInvolvement: level,
        })
        expect(result.success).toBe(true)
      })
    })

    it('should reject invalid meatAlcoholInvolvement value', () => {
      const result = ethicsComplianceSchema.safeParse({
        followsAhimsaPrinciples: true,
        usesAnimalTesting: false,
        meatAlcoholInvolvement: 'InvalidLevel',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(
          result.error.issues.some((i) => i.path.includes('meatAlcoholInvolvement'))
        ).toBe(true)
      }
    })

    it('should expose meatAlcoholInvolvementValues for validation', () => {
      expect(meatAlcoholInvolvementValues).toEqual([
        'None',
        'Sells',
        'Manufactures',
        'Distributes',
      ])
    })
  })
})

// ============================================================================
// T075: Declaration Requirements Validation Tests (must be true)
// ============================================================================
describe('Declaration Requirements (must be true)', () => {
  it('should require agreesToDharmaStandards to be true', () => {
    const result = declarationsSchema.safeParse({
      agreesToDharmaStandards: false,
      truthDeclaration: true,
      signatureName: 'Test User',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(
        result.error.issues.some(
          (i) =>
            i.path.includes('agreesToDharmaStandards') &&
            i.message.includes('Must agree to Dharma standards')
        )
      ).toBe(true)
    }
  })

  it('should require truthDeclaration to be true', () => {
    const result = declarationsSchema.safeParse({
      agreesToDharmaStandards: true,
      truthDeclaration: false,
      signatureName: 'Test User',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(
        result.error.issues.some(
          (i) =>
            i.path.includes('truthDeclaration') &&
            i.message.includes('Must declare that all information is truthful')
        )
      ).toBe(true)
    }
  })

  it('should reject when both declarations are false', () => {
    const result = declarationsSchema.safeParse({
      agreesToDharmaStandards: false,
      truthDeclaration: false,
      signatureName: 'Test User',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.length).toBeGreaterThanOrEqual(2)
    }
  })

  it('should accept when both declarations are true', () => {
    const result = declarationsSchema.safeParse({
      agreesToDharmaStandards: true,
      truthDeclaration: true,
      signatureName: 'Test User',
    })
    expect(result.success).toBe(true)
  })
})

// ============================================================================
// Complete Form Validation Tests
// ============================================================================
describe('Complete Form Validation', () => {
  const validFormData = {
    businessDetails: {
      businessName: 'Vedic Foods Pvt Ltd',
      businessType: 'Company',
      contactEmail: 'contact@vedicfoods.com',
    },
    governance: {
      hasNonHinduInvestors: false,
    },
    ethicsCompliance: {
      followsAhimsaPrinciples: true,
      usesAnimalTesting: false,
      meatAlcoholInvolvement: 'None',
    },
    laborAndFinance: {
      fairWagePolicy: true,
      donationsCharityTransparency: true,
    },
    declarations: {
      agreesToDharmaStandards: true,
      truthDeclaration: true,
      signatureName: 'Rajesh Sharma',
    },
  }

  it('should validate a complete valid form', () => {
    const result = hinduComplianceApplicationFormSchema.safeParse(validFormData)
    expect(result.success).toBe(true)
  })

  it('should fail validation when businessDetails is missing', () => {
    const { businessDetails, ...partialData } = validFormData
    const result = hinduComplianceApplicationFormSchema.safeParse(partialData)
    expect(result.success).toBe(false)
  })

  it('should fail validation when governance is missing', () => {
    const { governance, ...partialData } = validFormData
    const result = hinduComplianceApplicationFormSchema.safeParse(partialData)
    expect(result.success).toBe(false)
  })

  it('should fail validation when ethicsCompliance is missing', () => {
    const { ethicsCompliance, ...partialData } = validFormData
    const result = hinduComplianceApplicationFormSchema.safeParse(partialData)
    expect(result.success).toBe(false)
  })

  it('should fail validation when laborAndFinance is missing', () => {
    const { laborAndFinance, ...partialData } = validFormData
    const result = hinduComplianceApplicationFormSchema.safeParse(partialData)
    expect(result.success).toBe(false)
  })

  it('should fail validation when declarations is missing', () => {
    const { declarations, ...partialData } = validFormData
    const result = hinduComplianceApplicationFormSchema.safeParse(partialData)
    expect(result.success).toBe(false)
  })

  it('should validate form with all optional fields', () => {
    const fullFormData = {
      businessDetails: {
        businessName: 'Vedic Foods Pvt Ltd',
        legalName: 'Vedic Foods Private Limited',
        businessType: 'Company',
        category: 'Food & Beverage',
        country: 'India',
        state: 'Maharashtra',
        city: 'Mumbai',
        website: 'https://vedicfoods.com',
        contactEmail: 'contact@vedicfoods.com',
      },
      governance: {
        hasNonHinduInvestors: true,
        investorDisclosure: '10% held by international investors',
        decisionMakingProcess: 'Board-driven with dharmic principles',
      },
      ethicsCompliance: {
        followsAhimsaPrinciples: true,
        usesAnimalTesting: false,
        meatAlcoholInvolvement: 'None',
        environmentalImpactStatement: 'Carbon neutral operations',
      },
      laborAndFinance: {
        fairWagePolicy: true,
        debtInterestCompliance: 'No usurious lending practices',
        donationsCharityTransparency: true,
      },
      declarations: {
        agreesToDharmaStandards: true,
        truthDeclaration: true,
        signatureName: 'Rajesh Sharma',
        submittedAt: '2025-12-25T10:30:00.000Z',
      },
    }

    const result = hinduComplianceApplicationFormSchema.safeParse(fullFormData)
    expect(result.success).toBe(true)
  })
})

// ============================================================================
// Helper Function Tests
// ============================================================================
describe('Helper Functions', () => {
  describe('validateApplicationForm', () => {
    it('should return success=true for valid data', () => {
      const validData = {
        businessDetails: {
          businessName: 'Test Company',
          businessType: 'Company',
          contactEmail: 'test@example.com',
        },
        governance: {
          hasNonHinduInvestors: false,
        },
        ethicsCompliance: {
          followsAhimsaPrinciples: true,
          usesAnimalTesting: false,
          meatAlcoholInvolvement: 'None',
        },
        laborAndFinance: {
          fairWagePolicy: true,
          donationsCharityTransparency: true,
        },
        declarations: {
          agreesToDharmaStandards: true,
          truthDeclaration: true,
          signatureName: 'Test User',
        },
      }

      const result = validateApplicationForm(validData)
      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.errors).toBeUndefined()
    })

    it('should return success=false with errors for invalid data', () => {
      const invalidData = {
        businessDetails: {
          businessName: '',
          businessType: 'Company',
          contactEmail: 'test@example.com',
        },
        governance: {
          hasNonHinduInvestors: false,
        },
        ethicsCompliance: {
          followsAhimsaPrinciples: true,
          usesAnimalTesting: false,
          meatAlcoholInvolvement: 'None',
        },
        laborAndFinance: {
          fairWagePolicy: true,
          donationsCharityTransparency: true,
        },
        declarations: {
          agreesToDharmaStandards: true,
          truthDeclaration: true,
          signatureName: 'Test User',
        },
      }

      const result = validateApplicationForm(invalidData)
      expect(result.success).toBe(false)
      expect(result.errors).toBeDefined()
      expect(result.data).toBeUndefined()
    })
  })

  describe('formatValidationErrors', () => {
    it('should format Zod errors into path/message array', () => {
      const result = businessDetailsSchema.safeParse({
        businessName: '',
        businessType: 'InvalidType',
        contactEmail: 'invalid',
      })

      expect(result.success).toBe(false)
      if (!result.success) {
        const formatted = formatValidationErrors(result.error)
        expect(Array.isArray(formatted)).toBe(true)
        expect(formatted.length).toBeGreaterThan(0)
        expect(formatted[0]).toHaveProperty('path')
        expect(formatted[0]).toHaveProperty('message')
        expect(Array.isArray(formatted[0].path)).toBe(true)
      }
    })
  })
})
