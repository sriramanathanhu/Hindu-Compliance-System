/**
 * Zod Validation Schemas for Hindu Compliance Application Form
 *
 * This module provides runtime validation schemas that mirror the TypeScript interfaces.
 * The schemas include:
 * - Required field validation
 * - Enum value validation
 * - Conditional validation (e.g., investorDisclosure required when hasNonHinduInvestors is true)
 * - Declaration requirements (must be true to submit)
 *
 * @module forms/validation
 */

import { z } from 'zod'
import type { HinduComplianceApplicationForm } from './types'

/**
 * Valid business type values for validation
 */
export const businessTypeValues = ['Company', 'Product', 'Service', 'Temple', 'NGO'] as const

/**
 * Valid meat/alcohol involvement values for validation
 */
export const meatAlcoholInvolvementValues = ['None', 'Sells', 'Manufactures', 'Distributes'] as const

/**
 * Business Details Schema
 *
 * Required fields: businessName, businessType, contactEmail
 * Optional fields: legalName, category, country, state, city, website
 */
export const businessDetailsSchema = z.object({
  businessName: z
    .string({ required_error: 'Business name is required' })
    .min(1, 'Business name cannot be empty'),
  legalName: z.string().optional(),
  businessType: z.enum(businessTypeValues, {
    required_error: 'Business type is required',
    invalid_type_error: 'Invalid business type',
  }),
  category: z.string().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
  contactEmail: z
    .string({ required_error: 'Contact email is required' })
    .email('Invalid email format'),
})

/**
 * Governance Schema
 *
 * Required fields: hasNonHinduInvestors
 * Conditional: investorDisclosure is required when hasNonHinduInvestors is true
 * Optional fields: decisionMakingProcess
 */
export const governanceSchema = z
  .object({
    hasNonHinduInvestors: z.boolean({
      required_error: 'Must specify if non-Hindu investors exist',
    }),
    investorDisclosure: z.string().optional(),
    decisionMakingProcess: z.string().optional(),
  })
  .refine(
    (data) => {
      // If hasNonHinduInvestors is true, investorDisclosure is required
      if (data.hasNonHinduInvestors) {
        return (
          data.investorDisclosure !== undefined &&
          data.investorDisclosure !== null &&
          data.investorDisclosure.trim().length > 0
        )
      }
      return true
    },
    {
      message: 'Investor disclosure is required when non-Hindu investors exist',
      path: ['investorDisclosure'],
    }
  )

/**
 * Ethics Compliance Schema
 *
 * Required fields: followsAhimsaPrinciples, usesAnimalTesting, meatAlcoholInvolvement
 * Optional fields: environmentalImpactStatement
 */
export const ethicsComplianceSchema = z.object({
  followsAhimsaPrinciples: z.boolean({
    required_error: 'Must specify commitment to Ahimsa principles',
  }),
  usesAnimalTesting: z.boolean({
    required_error: 'Must specify animal testing status',
  }),
  meatAlcoholInvolvement: z.enum(meatAlcoholInvolvementValues, {
    required_error: 'Must specify meat/alcohol involvement level',
    invalid_type_error: 'Invalid meat/alcohol involvement value',
  }),
  environmentalImpactStatement: z.string().optional(),
})

/**
 * Labor and Finance Schema
 *
 * Required fields: fairWagePolicy, donationsCharityTransparency
 * Optional fields: debtInterestCompliance
 */
export const laborAndFinanceSchema = z.object({
  fairWagePolicy: z.boolean({
    required_error: 'Must specify fair wage policy commitment',
  }),
  debtInterestCompliance: z.string().optional(),
  donationsCharityTransparency: z.boolean({
    required_error: 'Must specify donations/charity transparency commitment',
  }),
})

/**
 * Declarations Schema
 *
 * Required fields: agreesToDharmaStandards (must be true), truthDeclaration (must be true), signatureName
 * Optional fields: submittedAt (auto-populated by server)
 */
export const declarationsSchema = z
  .object({
    agreesToDharmaStandards: z.boolean({
      required_error: 'Must agree to Dharma standards',
    }),
    truthDeclaration: z.boolean({
      required_error: 'Must declare truthfulness of information',
    }),
    signatureName: z
      .string({ required_error: 'Signature name is required' })
      .min(1, 'Signature name cannot be empty'),
    submittedAt: z.string().datetime().optional(),
  })
  .refine((data) => data.agreesToDharmaStandards === true, {
    message: 'Must agree to Dharma standards to submit application',
    path: ['agreesToDharmaStandards'],
  })
  .refine((data) => data.truthDeclaration === true, {
    message: 'Must declare that all information is truthful to submit application',
    path: ['truthDeclaration'],
  })

/**
 * Complete Hindu Compliance Application Form Schema
 *
 * Composes all section schemas into a complete form validation schema.
 * This schema is used by the API route to validate incoming form submissions.
 */
export const hinduComplianceApplicationFormSchema = z.object({
  businessDetails: businessDetailsSchema,
  governance: governanceSchema,
  ethicsCompliance: ethicsComplianceSchema,
  laborAndFinance: laborAndFinanceSchema,
  declarations: declarationsSchema,
})

/**
 * Type inferred from the Zod schema
 * This should match the HinduComplianceApplicationForm interface
 */
export type HinduComplianceApplicationFormInput = z.input<
  typeof hinduComplianceApplicationFormSchema
>

/**
 * Type of validated output from the Zod schema
 */
export type HinduComplianceApplicationFormOutput = z.output<
  typeof hinduComplianceApplicationFormSchema
>

/**
 * Validates form data and returns the result
 *
 * @param data - The form data to validate
 * @returns Validation result with success status and data or errors
 */
export function validateApplicationForm(data: unknown): {
  success: boolean
  data?: HinduComplianceApplicationForm
  errors?: z.ZodError
} {
  const result = hinduComplianceApplicationFormSchema.safeParse(data)

  if (result.success) {
    return {
      success: true,
      data: result.data as HinduComplianceApplicationForm,
    }
  }

  return {
    success: false,
    errors: result.error,
  }
}

/**
 * Formats Zod validation errors into a structured array
 *
 * @param error - The Zod error to format
 * @returns Array of error objects with path and message
 */
export function formatValidationErrors(
  error: z.ZodError
): Array<{ path: string[]; message: string }> {
  return error.errors.map((err) => ({
    path: err.path.map(String),
    message: err.message,
  }))
}
