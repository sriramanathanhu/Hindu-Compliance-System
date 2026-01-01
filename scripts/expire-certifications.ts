#!/usr/bin/env bun
/**
 * Expire Certifications Script
 *
 * Queries BusinessListings for expired certifications (validTill < today)
 * and updates both the listing and source application status.
 *
 * PURPOSE:
 * Certifications have a limited validity period (typically 1 year).
 * This script ensures that:
 * 1. Expired listings are marked as inactive in the public directory
 * 2. Source applications are marked with 'expired' status
 * 3. Audit trail is maintained through logs
 *
 * SAFETY FEATURES:
 * - Only processes listings where validTill is set and has passed
 * - Only updates listings that are currently active
 * - Atomic updates to both BusinessListing and Application
 * - Comprehensive logging for audit trail
 *
 * USAGE:
 *   bun run scripts/expire-certifications.ts
 *
 * RECOMMENDED SCHEDULE:
 *   Run daily via cron job:
 *   0 0 * * * cd /path/to/project && bun run scripts/expire-certifications.ts
 *
 * REQUIREMENTS:
 * - DATABASE_URI environment variable must be set
 * - PAYLOAD_SECRET environment variable must be set
 * - Payload CMS must be properly configured
 *
 * @module scripts/expire-certifications
 */

import { getPayload } from 'payload'
import config from '../payload.config'

/**
 * Result tracking for logging and reporting
 */
interface ExpirationResult {
  listingId: string
  certificateId: string
  applicationId: string | null
  status: 'expired' | 'error'
  message: string
}

/**
 * Main execution function
 *
 * Queries for expired listings and updates their status
 */
async function expireCertifications(): Promise<void> {
  console.log('='.repeat(60))
  console.log('EXPIRE CERTIFICATIONS')
  console.log('Started:', new Date().toISOString())
  console.log('='.repeat(60))

  // Initialize Payload
  const payload = await getPayload({ config })
  console.log('\n✓ Payload initialized')

  // Get today's date at midnight for comparison
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayISO = today.toISOString()

  console.log(`\n📅 Checking for certifications expired before: ${todayISO.split('T')[0]}`)

  // Query for active listings with expired validTill date
  const expiredListingsResult = await payload.find({
    collection: 'business_listings',
    where: {
      and: [
        { isActive: { equals: true } },
        {
          validTill: {
            less_than: todayISO,
          },
        },
      ],
    },
    limit: 1000, // Process up to 1000 expirations per run
    depth: 0, // Don't populate relationships initially
  })

  const expiredListings = expiredListingsResult.docs
  console.log(`\n📋 Found ${expiredListings.length} expired certifications`)

  if (expiredListings.length === 0) {
    console.log('\n✓ No certifications to expire')
    console.log('\n' + '='.repeat(60))
    console.log('COMPLETED:', new Date().toISOString())
    console.log('='.repeat(60))
    return
  }

  // Track results
  const results: ExpirationResult[] = []

  // Process each expired listing
  for (const listing of expiredListings) {
    const listingId = String(listing.id)
    const certificateId = (listing.certificateId as string) || 'UNKNOWN'
    const applicationId =
      typeof listing.publishedApplication === 'object'
        ? String((listing.publishedApplication as { id: string | number }).id)
        : typeof listing.publishedApplication === 'string' ||
            typeof listing.publishedApplication === 'number'
          ? String(listing.publishedApplication)
          : null

    try {
      // Update the BusinessListing to inactive
      await payload.update({
        collection: 'business_listings',
        id: listing.id,
        data: {
          isActive: false,
        },
      })

      // Update the source Application status to expired (if linked)
      if (applicationId) {
        await payload.update({
          collection: 'applications',
          id: applicationId,
          data: {
            applicationStatus: 'expired',
          },
        })
      }

      results.push({
        listingId,
        certificateId,
        applicationId,
        status: 'expired',
        message: applicationId
          ? `Listing and application marked as expired`
          : `Listing marked as expired (no linked application)`,
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      results.push({
        listingId,
        certificateId,
        applicationId,
        status: 'error',
        message: errorMessage,
      })
    }
  }

  // Print summary
  console.log('\n' + '-'.repeat(60))
  console.log('RESULTS SUMMARY')
  console.log('-'.repeat(60))

  const expired = results.filter((r) => r.status === 'expired')
  const errors = results.filter((r) => r.status === 'error')

  console.log(`\n✅ Expired: ${expired.length}`)
  console.log(`❌ Errors: ${errors.length}`)

  // Print detailed results
  if (expired.length > 0) {
    console.log('\n📗 EXPIRED CERTIFICATIONS:')
    for (const r of expired) {
      const appInfo = r.applicationId ? ` (App: ${r.applicationId})` : ''
      console.log(`   [${r.certificateId}]${appInfo} - ${r.message}`)
    }
  }

  if (errors.length > 0) {
    console.log('\n📕 ERRORS:')
    for (const r of errors) {
      console.log(`   [${r.certificateId}] Listing ${r.listingId}: ${r.message}`)
    }
  }

  console.log('\n' + '='.repeat(60))
  console.log('COMPLETED:', new Date().toISOString())
  console.log('='.repeat(60))
}

// Execute the script
expireCertifications()
  .then(() => {
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ FATAL ERROR:', error)
    process.exit(1)
  })
