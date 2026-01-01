/**
 * Integration Tests for Application Submission API
 *
 * Tests the POST /api/applications/apply endpoint for:
 * - Successful form submission
 * - Validation error handling
 * - Business snapshot population
 * - Conditional field validation
 * - Timestamp auto-population
 *
 * @module tests/integration/applications-apply
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from '../../src/app/api/applications/apply/route'
import {
  mapBusinessTypeToCategory,
  extractBusinessSnapshot,
} from '../../src/app/api/applications/apply/utils'
import type { HinduComplianceApplicationForm } from '../../src/forms/types'

// Mock Payload CMS
vi.mock('payload', () => ({
  getPayload: vi.fn(() =>
    Promise.resolve({
      create: vi.fn((args: { collection: string; data: Record<string, unknown> }) =>
        Promise.resolve({
          id: 'test-application-id-123',
          ...args.data,
        })
      ),
    })
  ),
}))

// Mock Payload config - needs default export
vi.mock('@payload-config', () => ({
  default: {},
}))

/**
 * Creates a valid form data object for testing
 */
function createValidFormData(
  overrides: Partial<HinduComplianceApplicationForm> = {}
): HinduComplianceApplicationForm {
  return {
    businessDetails: {
      businessName: 'Test Hindu Business',
      businessType: 'Company',
      contactEmail: 'test@example.com',
      ...overrides.businessDetails,
    },
    governance: {
      hasNonHinduInvestors: false,
      ...overrides.governance,
    },
    ethicsCompliance: {
      followsAhimsaPrinciples: true,
      usesAnimalTesting: false,
      meatAlcoholInvolvement: 'None',
      ...overrides.ethicsCompliance,
    },
    laborAndFinance: {
      fairWagePolicy: true,
      donationsCharityTransparency: true,
      ...overrides.laborAndFinance,
    },
    declarations: {
      agreesToDharmaStandards: true,
      truthDeclaration: true,
      signatureName: 'Test User',
      ...overrides.declarations,
    },
  } as HinduComplianceApplicationForm
}

/**
 * Creates a NextRequest with JSON body
 */
function createRequest(body: unknown): NextRequest {
  return new NextRequest('http://localhost:3000/api/applications/apply', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

// ============================================================================
// T088: Successful Submission Tests
// ============================================================================
describe('Successful Application Submission', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 201 status for valid form submission', async () => {
    const formData = createValidFormData()
    const request = createRequest(formData)

    const response = await POST(request)

    expect(response.status).toBe(201)
  })

  it('should return success=true in response body', async () => {
    const formData = createValidFormData()
    const request = createRequest(formData)

    const response = await POST(request)
    const body = await response.json()

    expect(body.success).toBe(true)
  })

  it('should return application ID in response', async () => {
    const formData = createValidFormData()
    const request = createRequest(formData)

    const response = await POST(request)
    const body = await response.json()

    expect(body.data).toBeDefined()
    expect(body.data.id).toBe('test-application-id-123')
  })

  it('should return applicationStatus as submitted', async () => {
    const formData = createValidFormData()
    const request = createRequest(formData)

    const response = await POST(request)
    const body = await response.json()

    expect(body.data.applicationStatus).toBe('submitted')
  })

  it('should return businessName from form data', async () => {
    const formData = createValidFormData({
      businessDetails: {
        businessName: 'Vedic Foods Pvt Ltd',
        businessType: 'Company',
        contactEmail: 'info@vedicfoods.com',
      },
    })
    const request = createRequest(formData)

    const response = await POST(request)
    const body = await response.json()

    expect(body.data.businessName).toBe('Vedic Foods Pvt Ltd')
    expect(body.data.contactEmail).toBe('info@vedicfoods.com')
  })
})

// ============================================================================
// T089: Validation Error Response Tests
// ============================================================================
describe('Validation Error Responses', () => {
  it('should return 400 for invalid JSON', async () => {
    const request = new NextRequest('http://localhost:3000/api/applications/apply', {
      method: 'POST',
      body: 'invalid json{',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    const response = await POST(request)

    expect(response.status).toBe(400)
    const body = await response.json()
    expect(body.success).toBe(false)
    expect(body.error.code).toBe('INVALID_JSON')
  })

  it('should return 400 for missing required fields', async () => {
    const invalidData = {
      businessDetails: {
        // Missing businessName
        businessType: 'Company',
        contactEmail: 'test@example.com',
      },
      governance: { hasNonHinduInvestors: false },
      ethicsCompliance: {
        followsAhimsaPrinciples: true,
        usesAnimalTesting: false,
        meatAlcoholInvolvement: 'None',
      },
      laborAndFinance: { fairWagePolicy: true, donationsCharityTransparency: true },
      declarations: {
        agreesToDharmaStandards: true,
        truthDeclaration: true,
        signatureName: 'Test',
      },
    }
    const request = createRequest(invalidData)

    const response = await POST(request)

    expect(response.status).toBe(400)
    const body = await response.json()
    expect(body.success).toBe(false)
    expect(body.error.code).toBe('VALIDATION_ERROR')
  })

  it('should include validation error details', async () => {
    const invalidData = {
      businessDetails: {
        businessName: '', // Empty name should fail
        businessType: 'Company',
        contactEmail: 'test@example.com',
      },
      governance: { hasNonHinduInvestors: false },
      ethicsCompliance: {
        followsAhimsaPrinciples: true,
        usesAnimalTesting: false,
        meatAlcoholInvolvement: 'None',
      },
      laborAndFinance: { fairWagePolicy: true, donationsCharityTransparency: true },
      declarations: {
        agreesToDharmaStandards: true,
        truthDeclaration: true,
        signatureName: 'Test',
      },
    }
    const request = createRequest(invalidData)

    const response = await POST(request)
    const body = await response.json()

    expect(body.error.details).toBeDefined()
    expect(Array.isArray(body.error.details)).toBe(true)
    expect(body.error.details.length).toBeGreaterThan(0)
    expect(body.error.details[0]).toHaveProperty('path')
    expect(body.error.details[0]).toHaveProperty('message')
  })

  it('should return 400 for invalid email format', async () => {
    const formData = createValidFormData({
      businessDetails: {
        businessName: 'Test Business',
        businessType: 'Company',
        contactEmail: 'invalid-email',
      },
    })
    const request = createRequest(formData)

    const response = await POST(request)

    expect(response.status).toBe(400)
    const body = await response.json()
    expect(body.error.code).toBe('VALIDATION_ERROR')
  })

  it('should return 400 for invalid businessType enum', async () => {
    const formData = {
      businessDetails: {
        businessName: 'Test Business',
        businessType: 'InvalidType',
        contactEmail: 'test@example.com',
      },
      governance: { hasNonHinduInvestors: false },
      ethicsCompliance: {
        followsAhimsaPrinciples: true,
        usesAnimalTesting: false,
        meatAlcoholInvolvement: 'None',
      },
      laborAndFinance: { fairWagePolicy: true, donationsCharityTransparency: true },
      declarations: {
        agreesToDharmaStandards: true,
        truthDeclaration: true,
        signatureName: 'Test',
      },
    }
    const request = createRequest(formData)

    const response = await POST(request)

    expect(response.status).toBe(400)
  })
})

// ============================================================================
// T090: Business Snapshot Population Tests
// ============================================================================
describe('Business Snapshot Population', () => {
  it('should map businessName to businessSnapshot', () => {
    const formData = createValidFormData({
      businessDetails: {
        businessName: 'Sacred Temple Foods',
        businessType: 'Company',
        contactEmail: 'contact@sacredtemple.com',
      },
    })

    const snapshot = extractBusinessSnapshot(formData)

    expect(snapshot.businessName).toBe('Sacred Temple Foods')
  })

  it('should map contactEmail to businessSnapshot', () => {
    const formData = createValidFormData({
      businessDetails: {
        businessName: 'Test Business',
        businessType: 'Company',
        contactEmail: 'contact@test.com',
      },
    })

    const snapshot = extractBusinessSnapshot(formData)

    expect(snapshot.contactEmail).toBe('contact@test.com')
  })

  it('should map optional legalName to businessSnapshot', () => {
    const formData = createValidFormData({
      businessDetails: {
        businessName: 'Test Business',
        legalName: 'Test Business Private Limited',
        businessType: 'Company',
        contactEmail: 'contact@test.com',
      },
    })

    const snapshot = extractBusinessSnapshot(formData)

    expect(snapshot.legalName).toBe('Test Business Private Limited')
  })

  it('should map optional country to businessSnapshot', () => {
    const formData = createValidFormData({
      businessDetails: {
        businessName: 'Test Business',
        businessType: 'Company',
        country: 'India',
        contactEmail: 'contact@test.com',
      },
    })

    const snapshot = extractBusinessSnapshot(formData)

    expect(snapshot.country).toBe('India')
  })

  it('should map optional website to businessSnapshot', () => {
    const formData = createValidFormData({
      businessDetails: {
        businessName: 'Test Business',
        businessType: 'Company',
        website: 'https://example.com',
        contactEmail: 'contact@test.com',
      },
    })

    const snapshot = extractBusinessSnapshot(formData)

    expect(snapshot.website).toBe('https://example.com')
  })
})

// ============================================================================
// T091: Conditional investorDisclosure Validation Tests
// ============================================================================
describe('Conditional investorDisclosure Validation', () => {
  it('should accept submission without investorDisclosure when hasNonHinduInvestors is false', async () => {
    const formData = createValidFormData({
      governance: {
        hasNonHinduInvestors: false,
      },
    })
    const request = createRequest(formData)

    const response = await POST(request)

    expect(response.status).toBe(201)
  })

  it('should reject submission without investorDisclosure when hasNonHinduInvestors is true', async () => {
    const formData = createValidFormData({
      governance: {
        hasNonHinduInvestors: true,
        // Missing required investorDisclosure
      },
    })
    const request = createRequest(formData)

    const response = await POST(request)

    expect(response.status).toBe(400)
    const body = await response.json()
    expect(body.error.code).toBe('VALIDATION_ERROR')
  })

  it('should accept submission with investorDisclosure when hasNonHinduInvestors is true', async () => {
    const formData = createValidFormData({
      governance: {
        hasNonHinduInvestors: true,
        investorDisclosure: '10% held by international investors from Singapore',
      },
    })
    const request = createRequest(formData)

    const response = await POST(request)

    expect(response.status).toBe(201)
  })

  it('should reject empty investorDisclosure when hasNonHinduInvestors is true', async () => {
    const formData = createValidFormData({
      governance: {
        hasNonHinduInvestors: true,
        investorDisclosure: '',
      },
    })
    const request = createRequest(formData)

    const response = await POST(request)

    expect(response.status).toBe(400)
  })
})

// ============================================================================
// T092: submittedAt Auto-Population Tests
// ============================================================================
describe('submittedAt Auto-Population', () => {
  it('should include submittedAt in successful response', async () => {
    const formData = createValidFormData()
    const request = createRequest(formData)

    const response = await POST(request)
    const body = await response.json()

    expect(body.data.submittedAt).toBeDefined()
  })

  it('should return submittedAt as valid ISO timestamp', async () => {
    const formData = createValidFormData()
    const request = createRequest(formData)

    const response = await POST(request)
    const body = await response.json()

    // Verify it's a valid ISO date string
    const date = new Date(body.data.submittedAt)
    expect(date.toISOString()).toBe(body.data.submittedAt)
  })

  it('should set submittedAt to approximately current time', async () => {
    const beforeTime = new Date()
    const formData = createValidFormData()
    const request = createRequest(formData)

    const response = await POST(request)
    const body = await response.json()
    const afterTime = new Date()

    const submittedAt = new Date(body.data.submittedAt)
    expect(submittedAt.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime())
    expect(submittedAt.getTime()).toBeLessThanOrEqual(afterTime.getTime())
  })
})

// ============================================================================
// Helper Function Tests
// ============================================================================
describe('mapBusinessTypeToCategory Helper', () => {
  it('should map Company to services', () => {
    expect(mapBusinessTypeToCategory('Company')).toBe('services')
  })

  it('should map Product to manufacturing', () => {
    expect(mapBusinessTypeToCategory('Product')).toBe('manufacturing')
  })

  it('should map Service to services', () => {
    expect(mapBusinessTypeToCategory('Service')).toBe('services')
  })

  it('should map Temple to other', () => {
    expect(mapBusinessTypeToCategory('Temple')).toBe('other')
  })

  it('should map NGO to other', () => {
    expect(mapBusinessTypeToCategory('NGO')).toBe('other')
  })
})

describe('Declaration Validation', () => {
  it('should reject when agreesToDharmaStandards is false', async () => {
    const formData = createValidFormData({
      declarations: {
        agreesToDharmaStandards: false,
        truthDeclaration: true,
        signatureName: 'Test User',
      },
    })
    const request = createRequest(formData)

    const response = await POST(request)

    expect(response.status).toBe(400)
  })

  it('should reject when truthDeclaration is false', async () => {
    const formData = createValidFormData({
      declarations: {
        agreesToDharmaStandards: true,
        truthDeclaration: false,
        signatureName: 'Test User',
      },
    })
    const request = createRequest(formData)

    const response = await POST(request)

    expect(response.status).toBe(400)
  })
})
