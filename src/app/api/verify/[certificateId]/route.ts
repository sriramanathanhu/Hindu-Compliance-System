import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '../../../../../payload.config'

/**
 * Public Certificate Verification API
 *
 * GET /api/verify/:certificateId
 *
 * PURPOSE:
 * This endpoint provides public certificate verification similar to how
 * BBB (Better Business Bureau) allows consumers to verify business accreditation.
 * Anyone can query a certificate ID to verify if a business holds valid
 * Hindu Compliance certification.
 *
 * USE CASES:
 * - Consumers verifying business certification before purchase
 * - Partners validating supplier/vendor compliance status
 * - Businesses displaying verification badges on their website
 * - Third-party integrations checking certification validity
 *
 * SECURITY:
 * - No authentication required (public endpoint)
 * - Only returns public-safe information
 * - Does not expose internal application details
 * - Rate limiting should be applied at infrastructure level
 *
 * RESPONSE FORMAT:
 * Success (found & active):
 *   { success: true, businessName, certificateId, complianceLevel, validFrom, validTill, status: "active" }
 *
 * Success (found & expired):
 *   { success: true, businessName, certificateId, complianceLevel, validFrom, validTill, status: "expired" }
 *
 * Not Found:
 *   { success: false, error: "Invalid certificate" }
 *
 * @module api/verify/[certificateId]
 */

/**
 * Response type for certificate verification
 */
interface VerifyResponse {
  success: boolean
  businessName?: string
  certificateId?: string
  complianceLevel?: string
  validFrom?: string
  validTill?: string
  status?: 'active' | 'expired'
  error?: string
}

/**
 * GET /api/verify/:certificateId
 *
 * Verifies if a certificate ID is valid and returns certification details.
 * This is a public endpoint - no authentication required.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ certificateId: string }> }
): Promise<NextResponse<VerifyResponse>> {
  try {
    const { certificateId } = await params

    // Validate certificateId parameter
    if (!certificateId || typeof certificateId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Invalid certificate' },
        { status: 400 }
      )
    }

    // Sanitize input - remove whitespace and limit length
    const sanitizedCertificateId = certificateId.trim().slice(0, 100)

    if (!sanitizedCertificateId) {
      return NextResponse.json(
        { success: false, error: 'Invalid certificate' },
        { status: 400 }
      )
    }

    // Initialize Payload
    const payload = await getPayload({ config })

    // Query BusinessListings by certificateId
    // Note: We query regardless of isPublic/isActive to provide accurate verification
    // Even private or inactive listings should be verifiable by certificate ID
    const result = await payload.find({
      collection: 'business_listings',
      where: {
        certificateId: {
          equals: sanitizedCertificateId,
        },
      },
      limit: 1,
      depth: 0, // Don't populate relationships
    })

    // Certificate not found
    if (result.docs.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid certificate' },
        { status: 404 }
      )
    }

    const listing = result.docs[0]

    // Determine if certificate is expired
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    let status: 'active' | 'expired' = 'active'

    if (listing.validTill) {
      const validTillDate = new Date(listing.validTill as string)
      validTillDate.setHours(0, 0, 0, 0)

      if (validTillDate < today) {
        status = 'expired'
      }
    }

    // Also check isActive flag - if manually deactivated, treat as expired
    if (listing.isActive === false) {
      status = 'expired'
    }

    // Return verification response with certification details
    const response: VerifyResponse = {
      success: true,
      businessName: listing.businessName as string,
      certificateId: listing.certificateId as string,
      complianceLevel: listing.complianceLevel as string | undefined,
      validFrom: listing.validFrom as string | undefined,
      validTill: listing.validTill as string | undefined,
      status,
    }

    return NextResponse.json(response, { status: 200 })
  } catch (error) {
    // Log error for debugging but don't expose details to client
    console.error('Certificate verification error:', error)

    return NextResponse.json(
      { success: false, error: 'Verification service unavailable' },
      { status: 500 }
    )
  }
}
