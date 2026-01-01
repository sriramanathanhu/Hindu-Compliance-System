#!/usr/bin/env bun
/**
 * Certificate Badge Embed Code Generator
 *
 * Generates embeddable HTML badge snippets for certified businesses.
 *
 * PURPOSE:
 * This script produces trust seal embed codes similar to BBB.org accreditation
 * badges. Certified businesses can embed these badges on their websites to
 * publicly display their Hindu Compliance certification status.
 *
 * TRUST SEAL SYSTEM:
 * - Badges link to the public verification endpoint for transparency
 * - Visual indicator of compliance level (basic, standard, advanced, premium)
 * - Clicking the badge allows consumers to verify certification authenticity
 * - Similar to "BBB Accredited Business" seals that link to BBB profiles
 *
 * USAGE:
 *   bun run scripts/generate-badge.ts <certificateId>
 *
 * EXAMPLE:
 *   bun run scripts/generate-badge.ts CERT-2024-001
 *
 * OUTPUT:
 *   Prints embeddable HTML snippet to stdout
 *
 * REQUIREMENTS:
 * - DATABASE_URI environment variable must be set
 * - PAYLOAD_SECRET environment variable must be set
 * - Payload CMS must be properly configured
 *
 * @module scripts/generate-badge
 */

import { getPayload } from 'payload'
import config from '../payload.config'

// =============================================================================
// CONFIGURATION
// =============================================================================

/**
 * Base URL for the Hindu Compliance System
 * In production, this should be set via environment variable
 */
const BASE_URL = process.env.HCS_BASE_URL || 'https://yourdomain.org'

/**
 * Valid compliance levels that map to badge assets
 */
const COMPLIANCE_LEVELS = ['basic', 'standard', 'advanced', 'premium'] as const
type ComplianceLevel = (typeof COMPLIANCE_LEVELS)[number]

/**
 * Badge style configuration - extensible for future badge variants
 *
 * Add new badge styles here without breaking existing embeds.
 * Each style defines the image path pattern and alt text template.
 */
interface BadgeStyle {
  /** Unique identifier for the badge style */
  id: string
  /** Description of this badge style */
  description: string
  /** Function to generate image path for a given compliance level */
  getImagePath: (level: ComplianceLevel) => string
  /** Function to generate alt text for a given compliance level */
  getAltText: (level: ComplianceLevel) => string
  /** Optional CSS class to add to the badge */
  cssClass?: string
}

/**
 * Available badge styles - extensible for future variants
 *
 * To add a new badge style:
 * 1. Add a new entry to this object
 * 2. Create corresponding SVG assets in /public/badges/
 * 3. Update CLI to accept --style parameter if needed
 */
const BADGE_STYLES: Record<string, BadgeStyle> = {
  default: {
    id: 'default',
    description: 'Standard certification badge',
    getImagePath: (level) => `${BASE_URL}/badges/${level}.svg`,
    getAltText: (level) => `Hindu Compliance Certified - ${level}`,
  },
  compact: {
    id: 'compact',
    description: 'Compact badge for smaller placements',
    getImagePath: (level) => `${BASE_URL}/badges/${level}-compact.svg`,
    getAltText: (level) => `HC Certified - ${level}`,
  },
  horizontal: {
    id: 'horizontal',
    description: 'Horizontal badge for headers/footers',
    getImagePath: (level) => `${BASE_URL}/badges/${level}-horizontal.svg`,
    getAltText: (level) => `Hindu Compliance Certified Business - ${level}`,
  },
  minimal: {
    id: 'minimal',
    description: 'Minimal icon-only badge',
    getImagePath: (level) => `${BASE_URL}/badges/${level}-minimal.svg`,
    getAltText: (level) => `Hindu Compliance Certified`,
  },
}

// =============================================================================
// TYPES
// =============================================================================

/**
 * Business listing data structure from Payload
 */
interface BusinessListing {
  id: string | number
  businessName: string
  certificateId: string
  complianceLevel: ComplianceLevel | null
  validTill: string | null
  isActive: boolean
  isPublic: boolean
}

/**
 * Badge generation result
 */
interface BadgeResult {
  success: boolean
  html?: string
  isExpired?: boolean
  error?: string
}

// =============================================================================
// VALIDATION FUNCTIONS
// =============================================================================

/**
 * Validates that a string is a valid compliance level
 *
 * @param level - String to validate
 * @returns True if valid compliance level
 */
function isValidComplianceLevel(level: string | null): level is ComplianceLevel {
  if (!level) return false
  return COMPLIANCE_LEVELS.includes(level as ComplianceLevel)
}

/**
 * Checks if a certificate is expired based on validTill date
 *
 * @param validTill - ISO date string or null
 * @returns True if expired, false if valid or no expiration set
 */
function isCertificateExpired(validTill: string | null): boolean {
  if (!validTill) return false

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const expirationDate = new Date(validTill)
  expirationDate.setHours(0, 0, 0, 0)

  return expirationDate < today
}

// =============================================================================
// BADGE GENERATION
// =============================================================================

/**
 * Generates HTML embed code for a certification badge
 *
 * @param certificateId - The certificate ID to embed
 * @param complianceLevel - The compliance level for badge styling
 * @param isExpired - Whether the certificate is expired
 * @param style - Badge style to use (default: 'default')
 * @returns HTML embed code string
 */
function generateBadgeHtml(
  certificateId: string,
  complianceLevel: ComplianceLevel,
  isExpired: boolean,
  style: BadgeStyle = BADGE_STYLES.default
): string {
  const verifyUrl = `${BASE_URL}/verify/${certificateId}`
  const imageUrl = style.getImagePath(complianceLevel)
  const altText = style.getAltText(complianceLevel)
  const cssClass = style.cssClass ? ` class="${style.cssClass}"` : ''

  const lines: string[] = []

  // Add expiration warning comment if applicable
  if (isExpired) {
    lines.push('<!-- Warning: This certificate is expired -->')
  }

  // Generate the badge embed HTML
  lines.push(`<a href="${verifyUrl}" target="_blank" rel="noopener noreferrer"${cssClass}>`)
  lines.push(`  <img src="${imageUrl}"`)
  lines.push(`       alt="${altText}" />`)
  lines.push('</a>')

  return lines.join('\n')
}

/**
 * Fetches a business listing by certificate ID and generates badge HTML
 *
 * @param certificateId - The certificate ID to look up
 * @param styleName - Badge style name (default: 'default')
 * @returns BadgeResult with success status and HTML or error
 */
async function generateBadge(
  certificateId: string,
  styleName: string = 'default'
): Promise<BadgeResult> {
  // Validate badge style
  const style = BADGE_STYLES[styleName]
  if (!style) {
    return {
      success: false,
      error: `Invalid badge style: ${styleName}. Available styles: ${Object.keys(BADGE_STYLES).join(', ')}`,
    }
  }

  // Initialize Payload
  const payload = await getPayload({ config })

  // Query for the business listing by certificate ID
  const result = await payload.find({
    collection: 'business_listings',
    where: {
      certificateId: {
        equals: certificateId,
      },
    },
    limit: 1,
    depth: 0,
  })

  // Check if certificate exists
  if (result.docs.length === 0) {
    return {
      success: false,
      error: `Certificate not found: ${certificateId}`,
    }
  }

  const listing = result.docs[0] as unknown as BusinessListing

  // Validate compliance level
  if (!isValidComplianceLevel(listing.complianceLevel)) {
    return {
      success: false,
      error: `Invalid compliance level for certificate ${certificateId}: ${listing.complianceLevel}`,
    }
  }

  // Check expiration status
  const isExpired = !listing.isActive || isCertificateExpired(listing.validTill)

  // Generate badge HTML
  const html = generateBadgeHtml(
    listing.certificateId,
    listing.complianceLevel,
    isExpired,
    style
  )

  return {
    success: true,
    html,
    isExpired,
  }
}

// =============================================================================
// CLI INTERFACE
// =============================================================================

/**
 * Prints usage instructions
 */
function printUsage(): void {
  console.log(`
Certificate Badge Generator
===========================

Generates embeddable HTML badge snippets for certified businesses.
Similar to BBB.org accreditation badges for public trust display.

USAGE:
  bun run scripts/generate-badge.ts <certificateId> [options]

ARGUMENTS:
  certificateId    The unique certificate ID (e.g., CERT-2024-001)

OPTIONS:
  --style=<name>   Badge style to use (default: default)
                   Available: ${Object.keys(BADGE_STYLES).join(', ')}
  --help           Show this help message

EXAMPLES:
  bun run scripts/generate-badge.ts CERT-2024-001
  bun run scripts/generate-badge.ts CERT-2024-001 --style=compact
  bun run scripts/generate-badge.ts CERT-2024-001 --style=horizontal

BADGE STYLES:
${Object.entries(BADGE_STYLES)
  .map(([name, style]) => `  ${name.padEnd(12)} ${style.description}`)
  .join('\n')}
`)
}

/**
 * Parses CLI arguments
 */
function parseArgs(): { certificateId: string | null; style: string; help: boolean } {
  const args = process.argv.slice(2)

  let certificateId: string | null = null
  let style = 'default'
  let help = false

  for (const arg of args) {
    if (arg === '--help' || arg === '-h') {
      help = true
    } else if (arg.startsWith('--style=')) {
      style = arg.slice(8)
    } else if (!arg.startsWith('-')) {
      certificateId = arg
    }
  }

  return { certificateId, style, help }
}

/**
 * Main execution function
 */
async function main(): Promise<void> {
  console.log('='.repeat(60))
  console.log('CERTIFICATE BADGE GENERATOR')
  console.log('='.repeat(60))

  const { certificateId, style, help } = parseArgs()

  // Show help if requested or no certificate ID provided
  if (help || !certificateId) {
    printUsage()
    process.exit(help ? 0 : 1)
  }

  console.log(`\nCertificate ID: ${certificateId}`)
  console.log(`Badge Style: ${style}`)
  console.log('')

  try {
    const result = await generateBadge(certificateId, style)

    if (!result.success) {
      console.error(`\n❌ ERROR: ${result.error}`)
      process.exit(1)
    }

    // Print expiration warning if applicable
    if (result.isExpired) {
      console.log('⚠️  WARNING: This certificate is expired')
      console.log('')
    }

    console.log('✅ Badge HTML generated successfully:')
    console.log('')
    console.log('-'.repeat(60))
    console.log(result.html)
    console.log('-'.repeat(60))
    console.log('')
    console.log('Copy the HTML above and paste it into your website.')
    console.log('')
    console.log('='.repeat(60))
    console.log('COMPLETED:', new Date().toISOString())
    console.log('='.repeat(60))
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    console.error(`\n❌ FATAL ERROR: ${errorMessage}`)
    process.exit(1)
  }
}

// Execute the script
main()
  .then(() => {
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ FATAL ERROR:', error)
    process.exit(1)
  })
