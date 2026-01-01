/**
 * Business File Upload API Route
 *
 * POST /api/applications/upload
 *
 * This endpoint allows businesses to upload proof documents (government IDs,
 * certificates, signed declarations, etc.) during the certification application
 * process. Files are stored in the internal Evidence collection for staff review.
 *
 * IMPORTANT: This is a public endpoint - businesses do NOT authenticate into
 * the backend. The uploaded documents are stored securely and only accessible
 * by internal staff (admin, assessor, auditor roles) through the Evidence
 * collection's access control.
 *
 * Workflow:
 * 1. Business submits file via multipart/form-data
 * 2. File is validated and stored in Evidence collection
 * 3. Returns document ID for linking to Application record
 * 4. Internal staff later review documents during certification process
 *
 * @module api/applications/upload
 */

import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

/**
 * Response type for successful upload
 */
interface UploadSuccessResponse {
  success: true
  docId: string
  url: string
}

/**
 * Response type for upload errors
 */
interface UploadErrorResponse {
  success: false
  error: string
}

type UploadResponse = UploadSuccessResponse | UploadErrorResponse

/**
 * Allowed MIME types for evidence uploads
 * Matches the Evidence collection configuration
 */
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.oasis.opendocument.text',
]

/**
 * Maximum file size in bytes (10MB)
 */
const MAX_FILE_SIZE = 10 * 1024 * 1024

/**
 * Handle POST requests for file uploads
 *
 * Accepts multipart/form-data with:
 * - file: The file to upload (required)
 * - purpose: Optional purpose category (governance_proof, owner_id, audit_doc, general)
 *
 * @param request - Next.js request object
 * @returns JSON response with document ID and URL on success
 */
export async function POST(request: NextRequest): Promise<NextResponse<UploadResponse>> {
  try {
    // Parse multipart form data
    const formData = await request.formData()
    const file = formData.get('file')
    const purpose = formData.get('purpose') as string | null

    // Validate file presence
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: 'No file provided. Please include a file in the request.',
        },
        { status: 400 }
      )
    }

    // Validate file type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid file type: ${file.type}. Allowed types: PDF, JPEG, PNG, WebP, Word documents, OpenDocument.`,
        },
        { status: 400 }
      )
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: `File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB.`,
        },
        { status: 400 }
      )
    }

    // Validate purpose if provided
    const validPurposes = ['governance_proof', 'owner_id', 'audit_doc', 'general']
    const documentPurpose = purpose && validPurposes.includes(purpose) ? purpose : 'general'

    // Initialize Payload
    const payload = await getPayload({ config })

    // Convert File to Buffer for Payload upload
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Create the Evidence document with the uploaded file
    // Using Payload's Local API to bypass access control for public uploads
    // The document will be owned by the system and reviewed by internal staff
    const evidenceDoc = await payload.create({
      collection: 'evidence',
      data: {
        purpose: documentPurpose,
        // uploadedAt and uploadedBy are set by hooks in Evidence collection
      },
      file: {
        data: buffer,
        mimetype: file.type,
        name: file.name,
        size: file.size,
      },
      // Override access control to allow public uploads
      // Documents are still protected by Evidence collection access control
      overrideAccess: true,
    })

    // Construct the URL for the uploaded file
    // Evidence collection stores files in /evidence directory
    const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || ''
    const fileUrl = evidenceDoc.url
      ? `${baseUrl}${evidenceDoc.url}`
      : `${baseUrl}/evidence/${evidenceDoc.filename}`

    return NextResponse.json({
      success: true,
      docId: String(evidenceDoc.id),
      url: fileUrl,
    })
  } catch (error) {
    // Log error for debugging (in production, use proper logging)
    console.error('File upload error:', error)

    // Return generic error to avoid exposing internal details
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to upload file. Please try again.',
      },
      { status: 500 }
    )
  }
}

/**
 * Handle unsupported HTTP methods
 */
export async function GET(): Promise<NextResponse<UploadErrorResponse>> {
  return NextResponse.json(
    {
      success: false,
      error: 'Method not allowed. Use POST to upload files.',
    },
    { status: 405 }
  )
}

export async function PUT(): Promise<NextResponse<UploadErrorResponse>> {
  return NextResponse.json(
    {
      success: false,
      error: 'Method not allowed. Use POST to upload files.',
    },
    { status: 405 }
  )
}

export async function DELETE(): Promise<NextResponse<UploadErrorResponse>> {
  return NextResponse.json(
    {
      success: false,
      error: 'Method not allowed. Use POST to upload files.',
    },
    { status: 405 }
  )
}
