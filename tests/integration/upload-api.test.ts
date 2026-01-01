/**
 * Upload API Integration Tests
 *
 * Tests for POST /api/applications/upload endpoint.
 * Verifies file upload functionality, validation, and error handling.
 *
 * @module tests/integration/upload-api
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

// Mock Payload CMS
vi.mock('payload', () => ({
  getPayload: vi.fn(),
}))

// Mock payload config
vi.mock('@payload-config', () => ({
  default: {},
}))

import { getPayload } from 'payload'
import { POST, GET, PUT, DELETE } from '../../src/app/api/applications/upload/route'

const mockGetPayload = vi.mocked(getPayload)

/**
 * Helper to create a mock File object
 */
function createMockFile(
  name: string,
  type: string,
  size: number,
  content: string = 'test content'
): File {
  const blob = new Blob([content], { type })
  // Override size for testing
  Object.defineProperty(blob, 'size', { value: size })
  return new File([blob], name, { type })
}

/**
 * Helper to create a mock NextRequest with FormData
 */
function createUploadRequest(formData: FormData): NextRequest {
  return {
    formData: () => Promise.resolve(formData),
  } as unknown as NextRequest
}

describe('Upload API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('POST /api/applications/upload', () => {
    describe('Successful Uploads', () => {
      it('should upload a PDF file successfully', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-123',
            filename: 'test-document.pdf',
            url: '/evidence/test-document.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('test.pdf', 'application/pdf', 1024))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(200)
        expect(data.success).toBe(true)
        expect(data.docId).toBe('evidence-123')
        expect(data.url).toContain('/evidence/test-document.pdf')
      })

      it('should upload a JPEG image successfully', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-456',
            filename: 'id-card.jpg',
            url: '/evidence/id-card.jpg',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('id-card.jpg', 'image/jpeg', 2048))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(200)
        expect(data.success).toBe(true)
        expect(data.docId).toBe('evidence-456')
      })

      it('should upload a PNG image successfully', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-789',
            filename: 'certificate.png',
            url: '/evidence/certificate.png',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('certificate.png', 'image/png', 3072))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(200)
        expect(data.success).toBe(true)
      })

      it('should upload a WebP image successfully', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-webp',
            filename: 'photo.webp',
            url: '/evidence/photo.webp',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('photo.webp', 'image/webp', 1500))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(200)
        expect(data.success).toBe(true)
      })

      it('should upload a Word document (.doc) successfully', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-doc',
            filename: 'declaration.doc',
            url: '/evidence/declaration.doc',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('declaration.doc', 'application/msword', 5000))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(200)
        expect(data.success).toBe(true)
      })

      it('should upload a Word document (.docx) successfully', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-docx',
            filename: 'contract.docx',
            url: '/evidence/contract.docx',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append(
          'file',
          createMockFile(
            'contract.docx',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            6000
          )
        )

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(200)
        expect(data.success).toBe(true)
      })

      it('should upload an OpenDocument text file successfully', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-odt',
            filename: 'report.odt',
            url: '/evidence/report.odt',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append(
          'file',
          createMockFile('report.odt', 'application/vnd.oasis.opendocument.text', 4000)
        )

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(200)
        expect(data.success).toBe(true)
      })
    })

    describe('Purpose Parameter', () => {
      it('should accept governance_proof purpose', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-gov',
            filename: 'governance.pdf',
            url: '/evidence/governance.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('governance.pdf', 'application/pdf', 1024))
        formData.append('purpose', 'governance_proof')

        const request = createUploadRequest(formData)
        await POST(request)

        expect(mockPayload.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              purpose: 'governance_proof',
            }),
          })
        )
      })

      it('should accept owner_id purpose', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-id',
            filename: 'aadhaar.pdf',
            url: '/evidence/aadhaar.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('aadhaar.pdf', 'application/pdf', 1024))
        formData.append('purpose', 'owner_id')

        const request = createUploadRequest(formData)
        await POST(request)

        expect(mockPayload.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              purpose: 'owner_id',
            }),
          })
        )
      })

      it('should accept audit_doc purpose', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-audit',
            filename: 'audit.pdf',
            url: '/evidence/audit.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('audit.pdf', 'application/pdf', 1024))
        formData.append('purpose', 'audit_doc')

        const request = createUploadRequest(formData)
        await POST(request)

        expect(mockPayload.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              purpose: 'audit_doc',
            }),
          })
        )
      })

      it('should accept general purpose', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-general',
            filename: 'misc.pdf',
            url: '/evidence/misc.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('misc.pdf', 'application/pdf', 1024))
        formData.append('purpose', 'general')

        const request = createUploadRequest(formData)
        await POST(request)

        expect(mockPayload.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              purpose: 'general',
            }),
          })
        )
      })

      it('should default to general for invalid purpose', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-default',
            filename: 'doc.pdf',
            url: '/evidence/doc.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('doc.pdf', 'application/pdf', 1024))
        formData.append('purpose', 'invalid_purpose')

        const request = createUploadRequest(formData)
        await POST(request)

        expect(mockPayload.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              purpose: 'general',
            }),
          })
        )
      })

      it('should default to general when purpose not provided', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-no-purpose',
            filename: 'doc.pdf',
            url: '/evidence/doc.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('doc.pdf', 'application/pdf', 1024))

        const request = createUploadRequest(formData)
        await POST(request)

        expect(mockPayload.create).toHaveBeenCalledWith(
          expect.objectContaining({
            data: expect.objectContaining({
              purpose: 'general',
            }),
          })
        )
      })
    })

    describe('Validation Errors', () => {
      it('should reject request without file', async () => {
        const formData = new FormData()

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(400)
        expect(data.success).toBe(false)
        expect(data.error).toContain('No file provided')
      })

      it('should reject invalid file type (executable)', async () => {
        const formData = new FormData()
        formData.append('file', createMockFile('malware.exe', 'application/x-msdownload', 1024))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(400)
        expect(data.success).toBe(false)
        expect(data.error).toContain('Invalid file type')
      })

      it('should reject invalid file type (HTML)', async () => {
        const formData = new FormData()
        formData.append('file', createMockFile('page.html', 'text/html', 1024))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(400)
        expect(data.success).toBe(false)
        expect(data.error).toContain('Invalid file type')
      })

      it('should reject invalid file type (JavaScript)', async () => {
        const formData = new FormData()
        formData.append('file', createMockFile('script.js', 'application/javascript', 1024))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(400)
        expect(data.success).toBe(false)
        expect(data.error).toContain('Invalid file type')
      })

      it('should reject file exceeding size limit', async () => {
        const formData = new FormData()
        // 11MB file (exceeds 10MB limit)
        formData.append('file', createMockFile('large.pdf', 'application/pdf', 11 * 1024 * 1024))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(400)
        expect(data.success).toBe(false)
        expect(data.error).toContain('File too large')
      })

      it('should accept file at size limit (10MB)', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-max',
            filename: 'max-size.pdf',
            url: '/evidence/max-size.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        // Exactly 10MB
        formData.append('file', createMockFile('max-size.pdf', 'application/pdf', 10 * 1024 * 1024))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(200)
        expect(data.success).toBe(true)
      })
    })

    describe('Error Handling', () => {
      it('should return 500 on database error', async () => {
        const mockPayload = {
          create: vi.fn().mockRejectedValue(new Error('Database connection failed')),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('test.pdf', 'application/pdf', 1024))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(response.status).toBe(500)
        expect(data.success).toBe(false)
        expect(data.error).toBe('Failed to upload file. Please try again.')
      })

      it('should not expose internal error details', async () => {
        const mockPayload = {
          create: vi.fn().mockRejectedValue(new Error('Secret database credentials')),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('test.pdf', 'application/pdf', 1024))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(data.error).not.toContain('Secret')
        expect(data.error).not.toContain('credentials')
      })
    })

    describe('Payload Integration', () => {
      it('should use overrideAccess for public uploads', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-public',
            filename: 'public.pdf',
            url: '/evidence/public.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('public.pdf', 'application/pdf', 1024))

        const request = createUploadRequest(formData)
        await POST(request)

        expect(mockPayload.create).toHaveBeenCalledWith(
          expect.objectContaining({
            collection: 'evidence',
            overrideAccess: true,
          })
        )
      })

      it('should pass file data to Payload', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-file',
            filename: 'document.pdf',
            url: '/evidence/document.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('document.pdf', 'application/pdf', 2048))

        const request = createUploadRequest(formData)
        await POST(request)

        expect(mockPayload.create).toHaveBeenCalledWith(
          expect.objectContaining({
            file: expect.objectContaining({
              mimetype: 'application/pdf',
              name: 'document.pdf',
              size: 2048,
            }),
          })
        )
      })
    })

    describe('Response Format', () => {
      it('should return correct success response structure', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-struct',
            filename: 'test.pdf',
            url: '/evidence/test.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('test.pdf', 'application/pdf', 1024))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(data).toHaveProperty('success', true)
        expect(data).toHaveProperty('docId')
        expect(data).toHaveProperty('url')
        expect(typeof data.docId).toBe('string')
        expect(typeof data.url).toBe('string')
      })

      it('should return correct error response structure', async () => {
        const formData = new FormData()

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(data).toHaveProperty('success', false)
        expect(data).toHaveProperty('error')
        expect(typeof data.error).toBe('string')
      })

      it('should construct URL from evidence document', async () => {
        const mockPayload = {
          create: vi.fn().mockResolvedValue({
            id: 'evidence-url',
            filename: 'upload-test.pdf',
            url: '/evidence/upload-test.pdf',
          }),
        }
        mockGetPayload.mockResolvedValue(mockPayload as any)

        const formData = new FormData()
        formData.append('file', createMockFile('upload-test.pdf', 'application/pdf', 1024))

        const request = createUploadRequest(formData)
        const response = await POST(request)
        const data = await response.json()

        expect(data.url).toContain('/evidence/upload-test.pdf')
      })
    })
  })

  describe('HTTP Method Handling', () => {
    it('should reject GET requests', async () => {
      const response = await GET()
      const data = await response.json()

      expect(response.status).toBe(405)
      expect(data.success).toBe(false)
      expect(data.error).toContain('Method not allowed')
    })

    it('should reject PUT requests', async () => {
      const response = await PUT()
      const data = await response.json()

      expect(response.status).toBe(405)
      expect(data.success).toBe(false)
      expect(data.error).toContain('Method not allowed')
    })

    it('should reject DELETE requests', async () => {
      const response = await DELETE()
      const data = await response.json()

      expect(response.status).toBe(405)
      expect(data.success).toBe(false)
      expect(data.error).toContain('Method not allowed')
    })
  })
})
