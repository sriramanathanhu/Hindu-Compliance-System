/**
 * Certificate Verification API Tests
 *
 * Tests for the public certificate verification endpoint.
 * Verifies that consumers can look up certification status by certificate ID.
 *
 * @module tests/integration/verify-certificate
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

// Mock Payload CMS - must include buildConfig for config import
vi.mock('payload', () => ({
  getPayload: vi.fn(() =>
    Promise.resolve({
      find: vi.fn(),
    })
  ),
  buildConfig: vi.fn((config) => config),
}))

// Mock the database adapter
vi.mock('@payloadcms/db-postgres', () => ({
  postgresAdapter: vi.fn(() => ({})),
}))

// Mock the rich text editor
vi.mock('@payloadcms/richtext-lexical', () => ({
  lexicalEditor: vi.fn(() => ({})),
}))

// Import after mocking
import { getPayload } from 'payload'
import { GET } from '../../src/app/api/verify/[certificateId]/route'

describe('Certificate Verification API', () => {
  const mockPayload = {
    find: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getPayload).mockResolvedValue(mockPayload as never)
  })

  /**
   * Helper to create a mock request
   */
  function createRequest(certificateId: string): NextRequest {
    return new NextRequest(`http://localhost:3002/api/verify/${certificateId}`)
  }

  /**
   * Helper to create params promise
   */
  function createParams(certificateId: string): Promise<{ certificateId: string }> {
    return Promise.resolve({ certificateId })
  }

  describe('Valid Certificate Lookup', () => {
    it('should return active certificate details', async () => {
      const futureDate = new Date()
      futureDate.setFullYear(futureDate.getFullYear() + 1)

      mockPayload.find.mockResolvedValue({
        docs: [
          {
            businessName: 'Vedic Foods Pvt Ltd',
            certificateId: 'CERT-2024-001',
            complianceLevel: 'premium',
            validFrom: '2024-01-01',
            validTill: futureDate.toISOString().split('T')[0],
            isActive: true,
          },
        ],
      })

      const request = createRequest('CERT-2024-001')
      const response = await GET(request, { params: createParams('CERT-2024-001') })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.businessName).toBe('Vedic Foods Pvt Ltd')
      expect(data.certificateId).toBe('CERT-2024-001')
      expect(data.complianceLevel).toBe('premium')
      expect(data.status).toBe('active')
    })

    it('should return expired status when validTill is in the past', async () => {
      const pastDate = new Date()
      pastDate.setFullYear(pastDate.getFullYear() - 1)

      mockPayload.find.mockResolvedValue({
        docs: [
          {
            businessName: 'Expired Business Ltd',
            certificateId: 'CERT-2023-001',
            complianceLevel: 'standard',
            validFrom: '2023-01-01',
            validTill: pastDate.toISOString().split('T')[0],
            isActive: true,
          },
        ],
      })

      const request = createRequest('CERT-2023-001')
      const response = await GET(request, { params: createParams('CERT-2023-001') })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.businessName).toBe('Expired Business Ltd')
      expect(data.status).toBe('expired')
    })

    it('should return expired status when isActive is false', async () => {
      const futureDate = new Date()
      futureDate.setFullYear(futureDate.getFullYear() + 1)

      mockPayload.find.mockResolvedValue({
        docs: [
          {
            businessName: 'Deactivated Business',
            certificateId: 'CERT-2024-002',
            complianceLevel: 'basic',
            validFrom: '2024-01-01',
            validTill: futureDate.toISOString().split('T')[0],
            isActive: false,
          },
        ],
      })

      const request = createRequest('CERT-2024-002')
      const response = await GET(request, { params: createParams('CERT-2024-002') })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.status).toBe('expired')
    })

    it('should handle certificate without validTill as active', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [
          {
            businessName: 'No Expiry Business',
            certificateId: 'CERT-2024-003',
            complianceLevel: 'advanced',
            validFrom: '2024-01-01',
            validTill: null,
            isActive: true,
          },
        ],
      })

      const request = createRequest('CERT-2024-003')
      const response = await GET(request, { params: createParams('CERT-2024-003') })
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.status).toBe('active')
    })
  })

  describe('Invalid Certificate Lookup', () => {
    it('should return error for non-existent certificate', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [],
      })

      const request = createRequest('INVALID-CERT')
      const response = await GET(request, { params: createParams('INVALID-CERT') })
      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.success).toBe(false)
      expect(data.error).toBe('Invalid certificate')
    })

    it('should return error for empty certificate ID', async () => {
      const request = createRequest('')
      const response = await GET(request, { params: createParams('') })
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error).toBe('Invalid certificate')
    })

    it('should return error for whitespace-only certificate ID', async () => {
      const request = createRequest('   ')
      const response = await GET(request, { params: createParams('   ') })
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error).toBe('Invalid certificate')
    })
  })

  describe('Input Sanitization', () => {
    it('should trim whitespace from certificate ID', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [
          {
            businessName: 'Test Business',
            certificateId: 'CERT-2024-004',
            complianceLevel: 'basic',
            isActive: true,
          },
        ],
      })

      const request = createRequest('  CERT-2024-004  ')
      const response = await GET(request, { params: createParams('  CERT-2024-004  ') })

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            certificateId: {
              equals: 'CERT-2024-004',
            },
          },
        })
      )
    })

    it('should truncate overly long certificate IDs', async () => {
      const longId = 'A'.repeat(200)

      mockPayload.find.mockResolvedValue({
        docs: [],
      })

      const request = createRequest(longId)
      await GET(request, { params: createParams(longId) })

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            certificateId: {
              equals: 'A'.repeat(100),
            },
          },
        })
      )
    })
  })

  describe('Response Format', () => {
    it('should include all expected fields for active certificate', async () => {
      const futureDate = new Date()
      futureDate.setFullYear(futureDate.getFullYear() + 1)

      mockPayload.find.mockResolvedValue({
        docs: [
          {
            businessName: 'Complete Business',
            certificateId: 'CERT-2024-005',
            complianceLevel: 'premium',
            validFrom: '2024-01-01',
            validTill: futureDate.toISOString().split('T')[0],
            isActive: true,
          },
        ],
      })

      const request = createRequest('CERT-2024-005')
      const response = await GET(request, { params: createParams('CERT-2024-005') })
      const data = await response.json()

      expect(data).toHaveProperty('success', true)
      expect(data).toHaveProperty('businessName')
      expect(data).toHaveProperty('certificateId')
      expect(data).toHaveProperty('complianceLevel')
      expect(data).toHaveProperty('validFrom')
      expect(data).toHaveProperty('validTill')
      expect(data).toHaveProperty('status')
      expect(data).not.toHaveProperty('error')
    })

    it('should include error field for invalid certificate', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [],
      })

      const request = createRequest('INVALID')
      const response = await GET(request, { params: createParams('INVALID') })
      const data = await response.json()

      expect(data).toHaveProperty('success', false)
      expect(data).toHaveProperty('error')
      expect(data).not.toHaveProperty('businessName')
      expect(data).not.toHaveProperty('status')
    })
  })

  describe('Error Handling', () => {
    it('should return 500 on database error', async () => {
      mockPayload.find.mockRejectedValue(new Error('Database connection failed'))

      const request = createRequest('CERT-2024-001')
      const response = await GET(request, { params: createParams('CERT-2024-001') })
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.success).toBe(false)
      expect(data.error).toBe('Verification service unavailable')
    })

    it('should not expose internal error details', async () => {
      mockPayload.find.mockRejectedValue(new Error('Secret internal error'))

      const request = createRequest('CERT-2024-001')
      const response = await GET(request, { params: createParams('CERT-2024-001') })
      const data = await response.json()

      expect(data.error).not.toContain('Secret')
      expect(data.error).toBe('Verification service unavailable')
    })
  })

  describe('Query Configuration', () => {
    it('should query with depth 0 to avoid populating relationships', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest('CERT-2024-001')
      await GET(request, { params: createParams('CERT-2024-001') })

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          depth: 0,
        })
      )
    })

    it('should limit results to 1', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest('CERT-2024-001')
      await GET(request, { params: createParams('CERT-2024-001') })

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          limit: 1,
        })
      )
    })

    it('should query the business_listings collection', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest('CERT-2024-001')
      await GET(request, { params: createParams('CERT-2024-001') })

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          collection: 'business_listings',
        })
      )
    })
  })
})
