/**
 * Business Directory Search API Tests
 *
 * Tests for the public business directory search endpoint.
 * Verifies search functionality, filtering, and result formatting.
 *
 * @module tests/integration/business-search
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
import { GET } from '../../src/app/api/businesses/search/route'

describe('Business Directory Search API', () => {
  const mockPayload = {
    find: vi.fn(),
  }

  const futureDate = new Date()
  futureDate.setFullYear(futureDate.getFullYear() + 1)
  const futureDateStr = futureDate.toISOString().split('T')[0]

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getPayload).mockResolvedValue(mockPayload as never)
  })

  /**
   * Helper to create a mock request with query parameters
   */
  function createRequest(queryParams: Record<string, string> = {}): NextRequest {
    const url = new URL('http://localhost:3002/api/businesses/search')
    Object.entries(queryParams).forEach(([key, value]) => {
      url.searchParams.set(key, value)
    })
    return new NextRequest(url)
  }

  /**
   * Helper to create a mock business listing
   */
  function createMockListing(overrides: Partial<Record<string, unknown>> = {}) {
    return {
      businessName: 'Test Business',
      slug: 'test-business',
      country: 'India',
      state: 'Maharashtra',
      city: 'Mumbai',
      category: 'services',
      complianceLevel: 'standard',
      certificateId: 'CERT-2024-001',
      validTill: futureDateStr,
      isPublic: true,
      isActive: true,
      ...overrides,
    }
  }

  describe('Basic Search', () => {
    it('should return all active public listings when no filters provided', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [
          createMockListing({ businessName: 'Business A' }),
          createMockListing({ businessName: 'Business B', slug: 'business-b' }),
        ],
      })

      const request = createRequest()
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.count).toBe(2)
      expect(data.results).toHaveLength(2)
    })

    it('should return empty results when no matches found', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [],
      })

      const request = createRequest({ q: 'nonexistent' })
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.count).toBe(0)
      expect(data.results).toHaveLength(0)
    })
  })

  describe('Text Search (q parameter)', () => {
    it('should search by business name', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [createMockListing({ businessName: 'Vedic Foods' })],
      })

      const request = createRequest({ q: 'vedic' })
      await GET(request)

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            and: expect.arrayContaining([
              expect.objectContaining({
                or: expect.arrayContaining([
                  { businessName: { contains: 'vedic' } },
                ]),
              }),
            ]),
          }),
        })
      )
    })

    it('should search across multiple fields', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [createMockListing()],
      })

      const request = createRequest({ q: 'mumbai' })
      await GET(request)

      const callArgs = mockPayload.find.mock.calls[0][0]
      // Find the text search or condition (contains businessName field)
      const orCondition = callArgs.where.and.find(
        (c: { or?: Array<{ businessName?: unknown }> }) =>
          c.or && c.or.some((sub) => sub.businessName !== undefined)
      )

      expect(orCondition).toBeDefined()
      expect(orCondition.or).toContainEqual({ businessName: { contains: 'mumbai' } })
      expect(orCondition.or).toContainEqual({ category: { contains: 'mumbai' } })
      expect(orCondition.or).toContainEqual({ country: { contains: 'mumbai' } })
      expect(orCondition.or).toContainEqual({ state: { contains: 'mumbai' } })
      expect(orCondition.or).toContainEqual({ city: { contains: 'mumbai' } })
    })

    it('should convert search term to lowercase', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest({ q: 'MUMBAI' })
      await GET(request)

      const callArgs = mockPayload.find.mock.calls[0][0]
      // Find the text search or condition (contains businessName field)
      const orCondition = callArgs.where.and.find(
        (c: { or?: Array<{ businessName?: unknown }> }) =>
          c.or && c.or.some((sub) => sub.businessName !== undefined)
      )

      expect(orCondition).toBeDefined()
      expect(orCondition.or).toContainEqual({ city: { contains: 'mumbai' } })
    })
  })

  describe('Filter Parameters', () => {
    it('should filter by country', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [createMockListing({ country: 'India' })],
      })

      const request = createRequest({ country: 'India' })
      await GET(request)

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            and: expect.arrayContaining([{ country: { equals: 'India' } }]),
          }),
        })
      )
    })

    it('should filter by category', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [createMockListing({ category: 'technology' })],
      })

      const request = createRequest({ category: 'technology' })
      await GET(request)

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            and: expect.arrayContaining([{ category: { equals: 'technology' } }]),
          }),
        })
      )
    })

    it('should filter by complianceLevel', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [createMockListing({ complianceLevel: 'premium' })],
      })

      const request = createRequest({ complianceLevel: 'premium' })
      await GET(request)

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            and: expect.arrayContaining([{ complianceLevel: { equals: 'premium' } }]),
          }),
        })
      )
    })

    it('should reject invalid complianceLevel', async () => {
      const request = createRequest({ complianceLevel: 'invalid' })
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error).toContain('Invalid complianceLevel')
      expect(data.error).toContain('basic, standard, advanced, premium')
    })

    it('should combine multiple filters', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest({
        q: 'tech',
        country: 'India',
        category: 'technology',
        complianceLevel: 'advanced',
      })
      await GET(request)

      const callArgs = mockPayload.find.mock.calls[0][0]
      expect(callArgs.where.and).toContainEqual({ country: { equals: 'India' } })
      expect(callArgs.where.and).toContainEqual({ category: { equals: 'technology' } })
      expect(callArgs.where.and).toContainEqual({
        complianceLevel: { equals: 'advanced' },
      })
    })
  })

  describe('Base Filtering', () => {
    it('should always filter for isPublic = true', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest()
      await GET(request)

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            and: expect.arrayContaining([{ isPublic: { equals: true } }]),
          }),
        })
      )
    })

    it('should always filter for isActive = true', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest()
      await GET(request)

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            and: expect.arrayContaining([{ isActive: { equals: true } }]),
          }),
        })
      )
    })

    it('should filter for non-expired validTill', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest()
      await GET(request)

      const callArgs = mockPayload.find.mock.calls[0][0]
      type ValidTillCondition = { or?: Array<{ validTill?: unknown }> }
      const validTillCondition = callArgs.where.and.find(
        (c: ValidTillCondition) =>
          c.or?.some((sub) => sub.validTill !== undefined)
      )

      expect(validTillCondition).toBeDefined()
      expect(validTillCondition.or).toContainEqual(
        expect.objectContaining({
          validTill: { greater_than_equal: expect.any(String) },
        })
      )
    })

    it('should allow listings without validTill set', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest()
      await GET(request)

      const callArgs = mockPayload.find.mock.calls[0][0]
      type ValidTillCondition = { or?: Array<{ validTill?: unknown }> }
      const validTillCondition = callArgs.where.and.find(
        (c: ValidTillCondition) =>
          c.or?.some((sub) => sub.validTill !== undefined)
      )

      expect(validTillCondition.or).toContainEqual({ validTill: { exists: false } })
    })
  })

  describe('Response Format', () => {
    it('should return correct response structure', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [createMockListing()],
      })

      const request = createRequest()
      const response = await GET(request)
      const data = await response.json()

      expect(data).toHaveProperty('success', true)
      expect(data).toHaveProperty('count')
      expect(data).toHaveProperty('results')
      expect(Array.isArray(data.results)).toBe(true)
    })

    it('should return correct business result structure', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [createMockListing()],
      })

      const request = createRequest()
      const response = await GET(request)
      const data = await response.json()

      const result = data.results[0]
      expect(result).toHaveProperty('businessName')
      expect(result).toHaveProperty('slug')
      expect(result).toHaveProperty('country')
      expect(result).toHaveProperty('complianceLevel')
      expect(result).toHaveProperty('certificateId')
      expect(result).toHaveProperty('validTill')
    })

    it('should include optional fields when present', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [
          createMockListing({
            state: 'Maharashtra',
            city: 'Mumbai',
            category: 'services',
          }),
        ],
      })

      const request = createRequest()
      const response = await GET(request)
      const data = await response.json()

      const result = data.results[0]
      expect(result.state).toBe('Maharashtra')
      expect(result.city).toBe('Mumbai')
      expect(result.category).toBe('services')
    })

    it('should handle missing optional fields gracefully', async () => {
      mockPayload.find.mockResolvedValue({
        docs: [
          createMockListing({
            state: null,
            city: null,
            category: null,
          }),
        ],
      })

      const request = createRequest()
      const response = await GET(request)
      const data = await response.json()

      const result = data.results[0]
      expect(result.state).toBeUndefined()
      expect(result.city).toBeUndefined()
      expect(result.category).toBeUndefined()
    })
  })

  describe('Input Sanitization', () => {
    it('should trim whitespace from query parameters', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest({ country: '  India  ' })
      await GET(request)

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            and: expect.arrayContaining([{ country: { equals: 'India' } }]),
          }),
        })
      )
    })

    it('should truncate overly long search terms', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const longQuery = 'A'.repeat(300)
      const request = createRequest({ q: longQuery })
      await GET(request)

      const callArgs = mockPayload.find.mock.calls[0][0]
      // Find the text search or condition (contains businessName field)
      const orCondition = callArgs.where.and.find(
        (c: { or?: Array<{ businessName?: { contains?: string } }> }) =>
          c.or?.some((sub) => sub.businessName !== undefined)
      )

      expect(orCondition).toBeDefined()
      // Should be truncated to 200 characters for q parameter (lowercase)
      const searchTerm = orCondition.or[0].businessName.contains
      expect(searchTerm).toHaveLength(200)
      expect(searchTerm).toBe('a'.repeat(200)) // lowercase
    })

    it('should ignore empty query parameters', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest({ q: '', country: '' })
      await GET(request)

      const callArgs = mockPayload.find.mock.calls[0][0]

      // Should not have text search condition
      type TextSearchCondition = { or?: Array<{ businessName?: unknown }> }
      const hasTextSearch = callArgs.where.and.some(
        (c: TextSearchCondition) =>
          c.or?.some((sub) => sub.businessName !== undefined)
      )
      expect(hasTextSearch).toBe(false)

      // Should not have country filter
      const hasCountryFilter = callArgs.where.and.some(
        (c: { country?: { equals?: unknown } }) => c.country?.equals !== undefined
      )
      expect(hasCountryFilter).toBe(false)
    })
  })

  describe('Query Configuration', () => {
    it('should query the business_listings collection', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest()
      await GET(request)

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          collection: 'business_listings',
        })
      )
    })

    it('should limit results to 100', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest()
      await GET(request)

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          limit: 100,
        })
      )
    })

    it('should sort by most recently created first', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest()
      await GET(request)

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          sort: '-createdAt',
        })
      )
    })

    it('should use depth 0 to avoid populating relationships', async () => {
      mockPayload.find.mockResolvedValue({ docs: [] })

      const request = createRequest()
      await GET(request)

      expect(mockPayload.find).toHaveBeenCalledWith(
        expect.objectContaining({
          depth: 0,
        })
      )
    })
  })

  describe('Error Handling', () => {
    it('should return 500 on database error', async () => {
      mockPayload.find.mockRejectedValue(new Error('Database connection failed'))

      const request = createRequest()
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.success).toBe(false)
      expect(data.error).toBe('Search service unavailable')
    })

    it('should not expose internal error details', async () => {
      mockPayload.find.mockRejectedValue(new Error('Secret database credentials'))

      const request = createRequest()
      const response = await GET(request)
      const data = await response.json()

      expect(data.error).not.toContain('Secret')
      expect(data.error).toBe('Search service unavailable')
    })
  })

  describe('Compliance Level Validation', () => {
    it.each(['basic', 'standard', 'advanced', 'premium'])(
      'should accept valid complianceLevel: %s',
      async (level) => {
        mockPayload.find.mockResolvedValue({ docs: [] })

        const request = createRequest({ complianceLevel: level })
        const response = await GET(request)

        expect(response.status).toBe(200)
      }
    )

    it.each(['gold', 'silver', 'platinum', 'elite', 'BASIC', 'Premium'])(
      'should reject invalid complianceLevel: %s',
      async (level) => {
        const request = createRequest({ complianceLevel: level })
        const response = await GET(request)
        const data = await response.json()

        expect(response.status).toBe(400)
        expect(data.success).toBe(false)
      }
    )
  })
})
