import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import type { Where } from 'payload'
import config from '../../../../../payload.config'

/**
 * Public Business Directory Search API
 *
 * GET /api/businesses/search
 *
 * PURPOSE:
 * This endpoint powers the public business directory search, similar to how
 * BBB.org allows consumers to search for accredited businesses. Users can
 * find Hindu Compliance certified businesses by name, location, category,
 * or compliance level.
 *
 * USE CASES:
 * - Consumers searching for certified businesses in their area
 * - Partners finding compliant suppliers by category
 * - Directory browsing by compliance level
 * - Geographic filtering for local businesses
 *
 * QUERY PARAMETERS:
 * - q: Free text search across businessName, category, country, state, city
 * - country: Filter by country (exact match)
 * - category: Filter by category (exact match)
 * - complianceLevel: Filter by level (basic | standard | advanced | premium)
 *
 * FILTERING:
 * Only returns businesses where:
 * - isPublic = true (business opted for public visibility)
 * - isActive = true (certification is current)
 * - validTill >= today (certification has not expired)
 *
 * SECURITY:
 * - No authentication required (public endpoint)
 * - Only returns public-safe information
 * - Input sanitization applied to all query parameters
 * - Rate limiting should be applied at infrastructure level
 *
 * @module api/businesses/search
 */

/**
 * Business listing result structure for public display
 */
interface BusinessResult {
  businessName: string
  slug: string
  country: string
  state?: string
  city?: string
  category?: string
  complianceLevel: string
  certificateId: string
  validTill: string
}

/**
 * Search response structure
 */
interface SearchResponse {
  success: boolean
  count?: number
  results?: BusinessResult[]
  error?: string
}

/**
 * Valid compliance levels for filtering
 */
const VALID_COMPLIANCE_LEVELS = ['basic', 'standard', 'advanced', 'premium'] as const
type ComplianceLevel = (typeof VALID_COMPLIANCE_LEVELS)[number]

/**
 * Sanitizes a string input by trimming whitespace and limiting length
 *
 * @param input - Raw input string
 * @param maxLength - Maximum allowed length (default 100)
 * @returns Sanitized string or undefined if empty
 */
function sanitizeInput(input: string | null, maxLength = 100): string | undefined {
  if (!input) return undefined
  const sanitized = input.trim().slice(0, maxLength)
  return sanitized || undefined
}

/**
 * Validates if a string is a valid compliance level
 *
 * @param level - String to validate
 * @returns True if valid compliance level
 */
function isValidComplianceLevel(level: string): level is ComplianceLevel {
  return VALID_COMPLIANCE_LEVELS.includes(level as ComplianceLevel)
}

/**
 * Builds a text search condition for a field using contains operator
 * This provides ILIKE-style partial matching on PostgreSQL
 *
 * @param field - Field name to search
 * @param searchTerm - Search term to match
 * @returns Where condition for the field
 */
function buildTextSearchCondition(field: string, searchTerm: string): Where {
  return {
    [field]: {
      contains: searchTerm,
    },
  }
}

/**
 * GET /api/businesses/search
 *
 * Searches the public business directory with optional filters.
 * This is a public endpoint - no authentication required.
 */
export async function GET(request: NextRequest): Promise<NextResponse<SearchResponse>> {
  try {
    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const q = sanitizeInput(searchParams.get('q'), 200)
    const country = sanitizeInput(searchParams.get('country'))
    const category = sanitizeInput(searchParams.get('category'))
    const complianceLevelParam = sanitizeInput(searchParams.get('complianceLevel'))

    // Validate complianceLevel if provided
    let complianceLevel: ComplianceLevel | undefined
    if (complianceLevelParam) {
      if (!isValidComplianceLevel(complianceLevelParam)) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid complianceLevel. Must be one of: ${VALID_COMPLIANCE_LEVELS.join(', ')}`,
          },
          { status: 400 }
        )
      }
      complianceLevel = complianceLevelParam
    }

    // Initialize Payload
    const payload = await getPayload({ config })

    // Get today's date at midnight for expiration comparison
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayISO = today.toISOString()

    // Build base filter conditions (always applied)
    const baseConditions: Where[] = [
      { isPublic: { equals: true } },
      { isActive: { equals: true } },
      {
        or: [
          { validTill: { greater_than_equal: todayISO } },
          { validTill: { exists: false } },
        ],
      },
    ]

    // Build filter conditions from query parameters
    const filterConditions: Where[] = []

    // Country filter (exact match)
    if (country) {
      filterConditions.push({ country: { equals: country } })
    }

    // Category filter (exact match)
    if (category) {
      filterConditions.push({ category: { equals: category } })
    }

    // Compliance level filter (exact match)
    if (complianceLevel) {
      filterConditions.push({ complianceLevel: { equals: complianceLevel } })
    }

    // Text search across multiple fields
    // Uses 'contains' operator for ILIKE-style partial matching
    if (q) {
      const searchTerm = q.toLowerCase()
      filterConditions.push({
        or: [
          buildTextSearchCondition('businessName', searchTerm),
          buildTextSearchCondition('category', searchTerm),
          buildTextSearchCondition('country', searchTerm),
          buildTextSearchCondition('state', searchTerm),
          buildTextSearchCondition('city', searchTerm),
        ],
      })
    }

    // Combine all conditions
    const whereClause: Where = {
      and: [...baseConditions, ...filterConditions],
    }

    // Execute query
    const result = await payload.find({
      collection: 'business_listings',
      where: whereClause,
      limit: 100, // Limit results for performance
      sort: '-createdAt', // Most recently added first
      depth: 0, // Don't populate relationships
    })

    // Transform results to public format
    const results: BusinessResult[] = result.docs.map((doc) => ({
      businessName: doc.businessName as string,
      slug: doc.slug as string,
      country: doc.country as string,
      state: (doc.state as string) || undefined,
      city: (doc.city as string) || undefined,
      category: (doc.category as string) || undefined,
      complianceLevel: doc.complianceLevel as string,
      certificateId: doc.certificateId as string,
      validTill: doc.validTill as string,
    }))

    return NextResponse.json(
      {
        success: true,
        count: results.length,
        results,
      },
      { status: 200 }
    )
  } catch (error) {
    // Log error for debugging but don't expose details to client
    console.error('Business search error:', error)

    return NextResponse.json(
      { success: false, error: 'Search service unavailable' },
      { status: 500 }
    )
  }
}
