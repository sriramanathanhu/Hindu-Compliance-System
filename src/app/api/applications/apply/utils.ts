/**
 * Application Submission Utilities
 *
 * Helper functions for processing and transforming application form data
 * for storage in Payload CMS.
 *
 * @module app/api/applications/apply/utils
 */

import type { HinduComplianceApplicationForm, BusinessType } from '../../../../forms/types'

/**
 * Maps form businessType to Payload CMS category enum value
 *
 * @param businessType - The form business type value
 * @returns Payload category enum value
 */
export function mapBusinessTypeToCategory(
  businessType: BusinessType
): 'retail' | 'manufacturing' | 'services' | 'technology' | 'healthcare' | 'education' | 'other' {
  const mapping: Record<BusinessType, 'services' | 'manufacturing' | 'other'> = {
    Company: 'services',
    Product: 'manufacturing',
    Service: 'services',
    Temple: 'other',
    NGO: 'other',
  }
  return mapping[businessType]
}

/**
 * Extracts businessSnapshot fields from the form data
 *
 * @param formData - The validated form data
 * @returns Business snapshot object for Payload CMS
 */
export function extractBusinessSnapshot(formData: HinduComplianceApplicationForm): {
  businessName: string
  legalName?: string
  category:
    | 'retail'
    | 'manufacturing'
    | 'services'
    | 'technology'
    | 'healthcare'
    | 'education'
    | 'other'
  country?: string
  website?: string
  contactEmail: string
} {
  const { businessDetails } = formData

  return {
    businessName: businessDetails.businessName,
    legalName: businessDetails.legalName,
    category: mapBusinessTypeToCategory(businessDetails.businessType),
    country: businessDetails.country,
    website: businessDetails.website,
    contactEmail: businessDetails.contactEmail,
  }
}
