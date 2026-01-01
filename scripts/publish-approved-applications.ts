#!/usr/bin/env bun
/**
 * Publish Approved Applications Script
 *
 * Queries Payload CMS for applications with 'approved' or 'certified' status
 * and publishes them to the BusinessListings public directory.
 *
 * PURPOSE:
 * This script bridges the certification workflow and public directory.
 * When applications are approved/certified through the admin review process,
 * this script creates corresponding BusinessListing entries for public visibility.
 *
 * SAFETY FEATURES:
 * - Idempotent: Checks certificateId before insert to prevent duplicates
 * - Transactional: Each application is processed independently
 * - Logged: All operations are logged for audit trail
 * - Validated: Only processes applications with valid certification data
 *
 * USAGE:
 *   bun run scripts/publish-approved-applications.ts
 *
 * REQUIREMENTS:
 * - DATABASE_URI environment variable must be set
 * - PAYLOAD_SECRET environment variable must be set
 * - Payload CMS must be properly configured
 *
 * @module scripts/publish-approved-applications
 */

import { getPayload } from 'payload'
import config from '../payload.config'

/**
 * Application status values that qualify for publishing
 */
const PUBLISHABLE_STATUSES = ['approved', 'certified'] as const

/**
 * Result tracking for logging and reporting
 */
interface PublishResult {
  applicationId: string
  certificateId: string
  status: 'published' | 'skipped_existing' | 'skipped_invalid' | 'error'
  message: string
}

/**
 * Generates a URL-friendly slug from a business name
 *
 * @param businessName - The business name to slugify
 * @returns A lowercase, hyphenated slug
 */
function generateSlug(businessName: string): string {
  return businessName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Validates that an application has the required certification data
 *
 * @param application - The application document to validate
 * @returns True if the application has valid certification data
 */
function hasValidCertificationData(application: {
  certification?: {
    certificateId?: string
    complianceLevel?: string
    validFrom?: string
    validTill?: string
  }
  businessSnapshot?: {
    businessName?: string
    country?: string
  }
}): boolean {
  const { certification, businessSnapshot } = application

  // Must have certification group with certificateId
  if (!certification?.certificateId) {
    return false
  }

  // Must have business snapshot with name and country
  if (!businessSnapshot?.businessName || !businessSnapshot?.country) {
    return false
  }

  return true
}

/**
 * Main execution function
 *
 * Queries for publishable applications and creates BusinessListing entries
 */
async function publishApprovedApplications(): Promise<void> {
  console.log('='.repeat(60))
  console.log('PUBLISH APPROVED APPLICATIONS')
  console.log('Started:', new Date().toISOString())
  console.log('='.repeat(60))

  // Initialize Payload
  const payload = await getPayload({ config })
  console.log('\n✓ Payload initialized')

  // Query for applications with approved or certified status
  const applicationsResult = await payload.find({
    collection: 'applications',
    where: {
      applicationStatus: {
        in: PUBLISHABLE_STATUSES,
      },
    },
    limit: 1000, // Process up to 1000 applications per run
    depth: 0, // Don't populate relationships
  })

  const applications = applicationsResult.docs
  console.log(`\n📋 Found ${applications.length} publishable applications`)

  if (applications.length === 0) {
    console.log('\n✓ No applications to publish')
    console.log('\n' + '='.repeat(60))
    console.log('COMPLETED:', new Date().toISOString())
    console.log('='.repeat(60))
    return
  }

  // Track results
  const results: PublishResult[] = []

  // Process each application
  for (const application of applications) {
    const appId = String(application.id)

    try {
      // Validate certification data
      if (!hasValidCertificationData(application as Parameters<typeof hasValidCertificationData>[0])) {
        results.push({
          applicationId: appId,
          certificateId: 'N/A',
          status: 'skipped_invalid',
          message: 'Missing required certification data (certificateId, businessName, or country)',
        })
        continue
      }

      const certification = application.certification as {
        certificateId: string
        complianceLevel?: string
        validFrom?: string
        validTill?: string
      }
      const businessSnapshot = application.businessSnapshot as {
        businessName: string
        legalName?: string
        category?: string
        country: string
        website?: string
        contactEmail?: string
      }

      const certificateId = certification.certificateId

      // Check if a listing with this certificateId already exists
      const existingListing = await payload.find({
        collection: 'business_listings',
        where: {
          certificateId: {
            equals: certificateId,
          },
        },
        limit: 1,
      })

      if (existingListing.docs.length > 0) {
        results.push({
          applicationId: appId,
          certificateId,
          status: 'skipped_existing',
          message: 'Listing already exists with this certificateId',
        })
        continue
      }

      // Generate unique slug (append number if needed)
      let baseSlug = generateSlug(businessSnapshot.businessName)
      let slug = baseSlug
      let slugAttempt = 0

      // Check for slug uniqueness
      while (true) {
        const slugCheck = await payload.find({
          collection: 'business_listings',
          where: {
            slug: { equals: slug },
          },
          limit: 1,
        })

        if (slugCheck.docs.length === 0) {
          break // Slug is unique
        }

        slugAttempt++
        slug = `${baseSlug}-${slugAttempt}`

        // Safety limit to prevent infinite loop
        if (slugAttempt > 100) {
          throw new Error(`Could not generate unique slug for ${businessSnapshot.businessName}`)
        }
      }

      // Create the BusinessListing entry
      await payload.create({
        collection: 'business_listings',
        data: {
          businessName: businessSnapshot.businessName,
          slug,
          category: businessSnapshot.category || undefined,
          country: businessSnapshot.country,
          website: businessSnapshot.website || undefined,
          contactEmail: businessSnapshot.contactEmail || undefined,
          complianceLevel: certification.complianceLevel as
            | 'basic'
            | 'standard'
            | 'advanced'
            | 'premium'
            | undefined,
          certificateId,
          validFrom: certification.validFrom || undefined,
          validTill: certification.validTill || undefined,
          isPublic: true,
          isActive: true,
          publishedApplication: application.id,
        },
      })

      results.push({
        applicationId: appId,
        certificateId,
        status: 'published',
        message: `Published as "${businessSnapshot.businessName}" (${slug})`,
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      results.push({
        applicationId: appId,
        certificateId: 'N/A',
        status: 'error',
        message: errorMessage,
      })
    }
  }

  // Print summary
  console.log('\n' + '-'.repeat(60))
  console.log('RESULTS SUMMARY')
  console.log('-'.repeat(60))

  const published = results.filter((r) => r.status === 'published')
  const skippedExisting = results.filter((r) => r.status === 'skipped_existing')
  const skippedInvalid = results.filter((r) => r.status === 'skipped_invalid')
  const errors = results.filter((r) => r.status === 'error')

  console.log(`\n✅ Published: ${published.length}`)
  console.log(`⏭️  Skipped (already exists): ${skippedExisting.length}`)
  console.log(`⚠️  Skipped (invalid data): ${skippedInvalid.length}`)
  console.log(`❌ Errors: ${errors.length}`)

  // Print detailed results
  if (published.length > 0) {
    console.log('\n📗 PUBLISHED:')
    for (const r of published) {
      console.log(`   [${r.certificateId}] ${r.message}`)
    }
  }

  if (skippedExisting.length > 0) {
    console.log('\n📙 SKIPPED (existing):')
    for (const r of skippedExisting) {
      console.log(`   [${r.certificateId}] App ${r.applicationId}`)
    }
  }

  if (skippedInvalid.length > 0) {
    console.log('\n📙 SKIPPED (invalid):')
    for (const r of skippedInvalid) {
      console.log(`   App ${r.applicationId}: ${r.message}`)
    }
  }

  if (errors.length > 0) {
    console.log('\n📕 ERRORS:')
    for (const r of errors) {
      console.log(`   App ${r.applicationId}: ${r.message}`)
    }
  }

  console.log('\n' + '='.repeat(60))
  console.log('COMPLETED:', new Date().toISOString())
  console.log('='.repeat(60))
}

// Execute the script
publishApprovedApplications()
  .then(() => {
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ FATAL ERROR:', error)
    process.exit(1)
  })
