/**
 * Hindu Compliance Application Form Types
 *
 * This module defines the TypeScript interface for business-submitted certification data.
 * The form data is stored in the `applicationData` JSON field of the Applications collection.
 *
 * Key Design Principles:
 * - Businesses submit this data via the public /api/applications/apply endpoint
 * - Admin review happens in Payload CMS admin panel
 * - Businesses cannot mutate data after submission
 * - Certification decisions are Dharma-authority driven
 *
 * @module forms/types
 */

/**
 * Business type classification for Hindu compliance certification
 */
export type BusinessType = 'Company' | 'Product' | 'Service' | 'Temple' | 'NGO'

/**
 * Level of involvement with meat or alcohol products
 */
export type MeatAlcoholInvolvement = 'None' | 'Sells' | 'Manufactures' | 'Distributes'

/**
 * Core business identification information
 */
export interface BusinessDetails {
  /** Primary trading name (required) */
  businessName: string
  /** Registered legal entity name */
  legalName?: string
  /** Type of business entity (required) */
  businessType: BusinessType
  /** Business category/industry */
  category?: string
  /** Country of registration */
  country?: string
  /** State/province */
  state?: string
  /** City */
  city?: string
  /** Business website URL */
  website?: string
  /** Primary contact email (required) */
  contactEmail: string
}

/**
 * Ownership and decision-making structure
 */
export interface Governance {
  /** Whether non-Hindu investors exist (required) */
  hasNonHinduInvestors: boolean
  /** Details of non-Hindu investors - required if hasNonHinduInvestors is true */
  investorDisclosure?: string
  /** Description of governance structure */
  decisionMakingProcess?: string
}

/**
 * Dharmic ethics and principles adherence
 */
export interface EthicsCompliance {
  /** Commitment to non-violence (ahimsa) (required) */
  followsAhimsaPrinciples: boolean
  /** Whether animal testing is used (required) */
  usesAnimalTesting: boolean
  /** Level of involvement with meat or alcohol (required) */
  meatAlcoholInvolvement: MeatAlcoholInvolvement
  /** Environmental sustainability practices */
  environmentalImpactStatement?: string
}

/**
 * Fair labor and financial practices
 */
export interface LaborAndFinance {
  /** Commitment to fair wages (required) */
  fairWagePolicy: boolean
  /** Approach to ethical lending/borrowing */
  debtInterestCompliance?: string
  /** Transparency in charitable activities (required) */
  donationsCharityTransparency: boolean
}

/**
 * Legal attestations and signature
 */
export interface Declarations {
  /** Agreement to Dharmic standards - must be true to submit (required) */
  agreesToDharmaStandards: boolean
  /** Attestation that all information is truthful - must be true to submit (required) */
  truthDeclaration: boolean
  /** Name of signatory (required) */
  signatureName: string
  /** Submission timestamp - auto-filled by server */
  submittedAt?: string
}

/**
 * Hindu Compliance Application Form
 *
 * Complete form structure for business certification applications.
 * This interface defines the structure of the `applicationData` JSON field
 * in the Applications collection.
 *
 * @example
 * ```typescript
 * const application: HinduComplianceApplicationForm = {
 *   businessDetails: {
 *     businessName: "Vedic Foods Pvt Ltd",
 *     businessType: "Company",
 *     contactEmail: "contact@vedicfoods.com"
 *   },
 *   governance: {
 *     hasNonHinduInvestors: false
 *   },
 *   ethicsCompliance: {
 *     followsAhimsaPrinciples: true,
 *     usesAnimalTesting: false,
 *     meatAlcoholInvolvement: "None"
 *   },
 *   laborAndFinance: {
 *     fairWagePolicy: true,
 *     donationsCharityTransparency: true
 *   },
 *   declarations: {
 *     agreesToDharmaStandards: true,
 *     truthDeclaration: true,
 *     signatureName: "Rajesh Sharma"
 *   }
 * }
 * ```
 */
export interface HinduComplianceApplicationForm {
  /** Section 1: Core business identification */
  businessDetails: BusinessDetails
  /** Section 2: Ownership and governance structure */
  governance: Governance
  /** Section 3: Dharmic ethics and principles */
  ethicsCompliance: EthicsCompliance
  /** Section 4: Fair labor and financial practices */
  laborAndFinance: LaborAndFinance
  /** Section 5: Legal attestations */
  declarations: Declarations
}

/**
 * Valid business type values as a readonly array
 * Useful for runtime validation and iteration
 */
export const BUSINESS_TYPES: readonly BusinessType[] = [
  'Company',
  'Product',
  'Service',
  'Temple',
  'NGO',
] as const

/**
 * Valid meat/alcohol involvement values as a readonly array
 * Useful for runtime validation and iteration
 */
export const MEAT_ALCOHOL_INVOLVEMENT: readonly MeatAlcoholInvolvement[] = [
  'None',
  'Sells',
  'Manufactures',
  'Distributes',
] as const
