/**
 * Application Submission API Route
 *
 * POST /api/applications/apply
 *
 * Handles business application form submissions for Hindu compliance certification.
 * This endpoint validates form data using Zod schemas, extracts business snapshot
 * fields, and stores the application via Payload CMS Local API.
 *
 * @module app/api/applications/apply/route
 */

import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import {
  hinduComplianceApplicationFormSchema,
  formatValidationErrors,
} from '../../../../forms/validation'
import type { HinduComplianceApplicationForm } from '../../../../forms/types'
import { extractBusinessSnapshot } from './utils'

/**
 * Handles POST requests for application submission
 *
 * @param request - The incoming Next.js request
 * @returns JSON response with application ID or validation errors
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Parse request body
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_JSON',
            message: 'Invalid JSON in request body',
          },
        },
        { status: 400 }
      )
    }

    // Validate form data using Zod schema
    const validationResult = hinduComplianceApplicationFormSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Form validation failed',
            details: formatValidationErrors(validationResult.error),
          },
        },
        { status: 400 }
      )
    }

    const formData = validationResult.data as HinduComplianceApplicationForm

    // Auto-populate submittedAt timestamp
    const applicationData = {
      ...formData,
      declarations: {
        ...formData.declarations,
        submittedAt: new Date().toISOString(),
      },
    }

    // Extract business snapshot for Payload CMS fields
    const businessSnapshot = extractBusinessSnapshot(formData)

    // Get Payload instance
    const payload = await getPayload({ config })

    // Create application via Payload Local API
    const application = await payload.create({
      collection: 'applications',
      data: {
        applicationStatus: 'submitted',
        applicationData: applicationData,
        businessSnapshot: businessSnapshot,
        payment: {
          status: 'pending',
          amount: 0,
        },
      },
    })

    // Return success response with application ID
    return NextResponse.json(
      {
        success: true,
        data: {
          id: application.id,
          applicationStatus: 'submitted',
          businessName: businessSnapshot.businessName,
          contactEmail: businessSnapshot.contactEmail,
          submittedAt: applicationData.declarations.submittedAt,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    // Log error for debugging (in production, use proper logging)
    console.error('Application submission error:', error)

    // Return generic server error response
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SERVER_ERROR',
          message: 'An unexpected error occurred while processing your application',
        },
      },
      { status: 500 }
    )
  }
}
