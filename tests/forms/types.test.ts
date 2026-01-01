/**
 * Type Structure Validation Tests
 *
 * These tests verify the TypeScript interface structure and enum types
 * for the HinduComplianceApplicationForm.
 */

import { describe, it, expect } from 'vitest'
import type {
  HinduComplianceApplicationForm,
  BusinessType,
  MeatAlcoholInvolvement,
  BusinessDetails,
  Governance,
  EthicsCompliance,
  LaborAndFinance,
  Declarations,
} from '../../src/forms/types'
import { BUSINESS_TYPES, MEAT_ALCOHOL_INVOLVEMENT } from '../../src/forms/types'

describe('HinduComplianceApplicationForm Types', () => {
  describe('BusinessType enum', () => {
    it('should have exactly 5 valid business types', () => {
      expect(BUSINESS_TYPES).toHaveLength(5)
    })

    it('should include Company, Product, Service, Temple, NGO', () => {
      expect(BUSINESS_TYPES).toContain('Company')
      expect(BUSINESS_TYPES).toContain('Product')
      expect(BUSINESS_TYPES).toContain('Service')
      expect(BUSINESS_TYPES).toContain('Temple')
      expect(BUSINESS_TYPES).toContain('NGO')
    })

    it('should allow valid BusinessType values', () => {
      const validTypes: BusinessType[] = ['Company', 'Product', 'Service', 'Temple', 'NGO']
      validTypes.forEach((type) => {
        expect(BUSINESS_TYPES).toContain(type)
      })
    })
  })

  describe('MeatAlcoholInvolvement enum', () => {
    it('should have exactly 4 valid involvement levels', () => {
      expect(MEAT_ALCOHOL_INVOLVEMENT).toHaveLength(4)
    })

    it('should include None, Sells, Manufactures, Distributes', () => {
      expect(MEAT_ALCOHOL_INVOLVEMENT).toContain('None')
      expect(MEAT_ALCOHOL_INVOLVEMENT).toContain('Sells')
      expect(MEAT_ALCOHOL_INVOLVEMENT).toContain('Manufactures')
      expect(MEAT_ALCOHOL_INVOLVEMENT).toContain('Distributes')
    })

    it('should allow valid MeatAlcoholInvolvement values', () => {
      const validLevels: MeatAlcoholInvolvement[] = ['None', 'Sells', 'Manufactures', 'Distributes']
      validLevels.forEach((level) => {
        expect(MEAT_ALCOHOL_INVOLVEMENT).toContain(level)
      })
    })
  })

  describe('HinduComplianceApplicationForm interface structure', () => {
    it('should accept a valid complete form', () => {
      const validForm: HinduComplianceApplicationForm = {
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

      expect(validForm).toBeDefined()
      expect(validForm.businessDetails.businessName).toBe('Test Company')
      expect(validForm.governance.hasNonHinduInvestors).toBe(false)
      expect(validForm.ethicsCompliance.meatAlcoholInvolvement).toBe('None')
      expect(validForm.laborAndFinance.fairWagePolicy).toBe(true)
      expect(validForm.declarations.signatureName).toBe('Test User')
    })

    it('should accept a form with all optional fields', () => {
      const fullForm: HinduComplianceApplicationForm = {
        businessDetails: {
          businessName: 'Full Test Company',
          legalName: 'Full Test Company Pvt Ltd',
          businessType: 'Company',
          category: 'Technology',
          country: 'India',
          state: 'Maharashtra',
          city: 'Mumbai',
          website: 'https://example.com',
          contactEmail: 'contact@example.com',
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
          debtInterestCompliance: 'No usurious lending',
          donationsCharityTransparency: true,
        },
        declarations: {
          agreesToDharmaStandards: true,
          truthDeclaration: true,
          signatureName: 'Full Test User',
          submittedAt: '2025-12-25T10:30:00.000Z',
        },
      }

      expect(fullForm.businessDetails.legalName).toBe('Full Test Company Pvt Ltd')
      expect(fullForm.businessDetails.country).toBe('India')
      expect(fullForm.governance.investorDisclosure).toBeDefined()
      expect(fullForm.ethicsCompliance.environmentalImpactStatement).toBeDefined()
      expect(fullForm.laborAndFinance.debtInterestCompliance).toBeDefined()
      expect(fullForm.declarations.submittedAt).toBeDefined()
    })
  })

  describe('BusinessDetails interface', () => {
    it('should require businessName, businessType, and contactEmail', () => {
      const details: BusinessDetails = {
        businessName: 'Required Fields Only',
        businessType: 'Service',
        contactEmail: 'required@example.com',
      }

      expect(details.businessName).toBe('Required Fields Only')
      expect(details.businessType).toBe('Service')
      expect(details.contactEmail).toBe('required@example.com')
    })

    it('should allow all business types', () => {
      const businessTypes: BusinessType[] = ['Company', 'Product', 'Service', 'Temple', 'NGO']

      businessTypes.forEach((type) => {
        const details: BusinessDetails = {
          businessName: 'Test',
          businessType: type,
          contactEmail: 'test@example.com',
        }
        expect(details.businessType).toBe(type)
      })
    })
  })

  describe('Governance interface', () => {
    it('should require hasNonHinduInvestors', () => {
      const governance: Governance = {
        hasNonHinduInvestors: false,
      }

      expect(governance.hasNonHinduInvestors).toBe(false)
    })

    it('should allow investorDisclosure when hasNonHinduInvestors is true', () => {
      const governance: Governance = {
        hasNonHinduInvestors: true,
        investorDisclosure: 'Details about non-Hindu investors',
      }

      expect(governance.hasNonHinduInvestors).toBe(true)
      expect(governance.investorDisclosure).toBeDefined()
    })
  })

  describe('EthicsCompliance interface', () => {
    it('should require followsAhimsaPrinciples, usesAnimalTesting, and meatAlcoholInvolvement', () => {
      const ethics: EthicsCompliance = {
        followsAhimsaPrinciples: true,
        usesAnimalTesting: false,
        meatAlcoholInvolvement: 'None',
      }

      expect(ethics.followsAhimsaPrinciples).toBe(true)
      expect(ethics.usesAnimalTesting).toBe(false)
      expect(ethics.meatAlcoholInvolvement).toBe('None')
    })

    it('should allow all meat/alcohol involvement levels', () => {
      const levels: MeatAlcoholInvolvement[] = ['None', 'Sells', 'Manufactures', 'Distributes']

      levels.forEach((level) => {
        const ethics: EthicsCompliance = {
          followsAhimsaPrinciples: true,
          usesAnimalTesting: false,
          meatAlcoholInvolvement: level,
        }
        expect(ethics.meatAlcoholInvolvement).toBe(level)
      })
    })
  })

  describe('LaborAndFinance interface', () => {
    it('should require fairWagePolicy and donationsCharityTransparency', () => {
      const labor: LaborAndFinance = {
        fairWagePolicy: true,
        donationsCharityTransparency: true,
      }

      expect(labor.fairWagePolicy).toBe(true)
      expect(labor.donationsCharityTransparency).toBe(true)
    })
  })

  describe('Declarations interface', () => {
    it('should require agreesToDharmaStandards, truthDeclaration, and signatureName', () => {
      const declarations: Declarations = {
        agreesToDharmaStandards: true,
        truthDeclaration: true,
        signatureName: 'Test Signatory',
      }

      expect(declarations.agreesToDharmaStandards).toBe(true)
      expect(declarations.truthDeclaration).toBe(true)
      expect(declarations.signatureName).toBe('Test Signatory')
    })

    it('should allow optional submittedAt timestamp', () => {
      const declarations: Declarations = {
        agreesToDharmaStandards: true,
        truthDeclaration: true,
        signatureName: 'Test Signatory',
        submittedAt: '2025-12-25T10:30:00.000Z',
      }

      expect(declarations.submittedAt).toBe('2025-12-25T10:30:00.000Z')
    })
  })
})
