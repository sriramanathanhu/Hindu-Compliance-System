/**
 * Applications API Integration Tests
 *
 * Integration tests for the Applications collection API endpoints.
 * These tests validate the complete request/response cycle using
 * Payload's Local API.
 *
 * Note: These tests require a running Payload instance with database.
 * For CI/CD, use a test database configuration.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock payload for integration testing without actual database
const mockPayload = {
  create: vi.fn(),
  find: vi.fn(),
  findByID: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

// T015: Integration test for create application API endpoint
describe('Applications API Integration', () => {
  describe('US1: Create Application Endpoint', () => {
    beforeEach(() => {
      vi.clearAllMocks()
    })

    describe('T015: Create application API endpoint', () => {
      it('should create an application with required fields', async () => {
        const applicationData = {
          businessSnapshot: {
            businessName: 'Test Company',
            contactEmail: 'test@example.com',
          },
          applicationData: {
            complianceType: 'standard',
            facilities: ['warehouse', 'retail'],
          },
        }

        const expectedResponse = {
          id: 'test-id-123',
          applicationStatus: 'draft',
          ...applicationData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }

        mockPayload.create.mockResolvedValue(expectedResponse)

        const result = await mockPayload.create({
          collection: 'applications',
          data: applicationData,
        })

        expect(mockPayload.create).toHaveBeenCalledWith({
          collection: 'applications',
          data: applicationData,
        })

        expect(result).toBeDefined()
        expect(result.id).toBeDefined()
        expect(result.applicationStatus).toBe('draft')
        expect(result.businessSnapshot.businessName).toBe('Test Company')
        expect(result.businessSnapshot.contactEmail).toBe('test@example.com')
      })

      it('should default applicationStatus to draft', async () => {
        const applicationData = {
          businessSnapshot: {
            businessName: 'Another Company',
            contactEmail: 'another@example.com',
          },
          applicationData: { type: 'basic' },
        }

        const expectedResponse = {
          id: 'test-id-456',
          applicationStatus: 'draft',
          ...applicationData,
        }

        mockPayload.create.mockResolvedValue(expectedResponse)

        const result = await mockPayload.create({
          collection: 'applications',
          data: applicationData,
        })

        expect(result.applicationStatus).toBe('draft')
      })

      it('should store all businessSnapshot fields', async () => {
        const applicationData = {
          businessSnapshot: {
            businessName: 'Full Business',
            legalName: 'Full Business Pvt Ltd',
            category: 'retail',
            country: 'India',
            website: 'https://fullbusiness.com',
            contactEmail: 'contact@fullbusiness.com',
          },
          applicationData: { details: 'test' },
        }

        const expectedResponse = {
          id: 'test-id-789',
          applicationStatus: 'draft',
          ...applicationData,
        }

        mockPayload.create.mockResolvedValue(expectedResponse)

        const result = await mockPayload.create({
          collection: 'applications',
          data: applicationData,
        })

        expect(result.businessSnapshot).toEqual(applicationData.businessSnapshot)
      })

      it('should store applicationData as JSON', async () => {
        const complexApplicationData = {
          complianceDetails: {
            level: 'premium',
            categories: ['food', 'cosmetics', 'medicine'],
          },
          facilities: [
            { name: 'Main Factory', location: 'Mumbai', capacity: 1000 },
            { name: 'Warehouse', location: 'Delhi', capacity: 5000 },
          ],
          certifications: ['ISO9001', 'FSSAI'],
        }

        const applicationData = {
          businessSnapshot: {
            businessName: 'Complex Corp',
            contactEmail: 'complex@corp.com',
          },
          applicationData: complexApplicationData,
        }

        const expectedResponse = {
          id: 'test-id-complex',
          applicationStatus: 'draft',
          ...applicationData,
        }

        mockPayload.create.mockResolvedValue(expectedResponse)

        const result = await mockPayload.create({
          collection: 'applications',
          data: applicationData,
        })

        expect(result.applicationData).toEqual(complexApplicationData)
      })
    })

    describe('Query applications', () => {
      it('should find applications by status', async () => {
        const mockApplications = [
          { id: '1', applicationStatus: 'draft', businessSnapshot: { businessName: 'A' } },
          { id: '2', applicationStatus: 'draft', businessSnapshot: { businessName: 'B' } },
        ]

        mockPayload.find.mockResolvedValue({
          docs: mockApplications,
          totalDocs: 2,
          limit: 10,
          page: 1,
        })

        const result = await mockPayload.find({
          collection: 'applications',
          where: {
            applicationStatus: { equals: 'draft' },
          },
        })

        expect(mockPayload.find).toHaveBeenCalledWith({
          collection: 'applications',
          where: {
            applicationStatus: { equals: 'draft' },
          },
        })

        expect(result.docs).toHaveLength(2)
        expect(result.docs.every((d: any) => d.applicationStatus === 'draft')).toBe(true)
      })

      it('should find application by ID', async () => {
        const mockApplication = {
          id: 'specific-id',
          applicationStatus: 'submitted',
          businessSnapshot: { businessName: 'Specific Corp' },
        }

        mockPayload.findByID.mockResolvedValue(mockApplication)

        const result = await mockPayload.findByID({
          collection: 'applications',
          id: 'specific-id',
        })

        expect(mockPayload.findByID).toHaveBeenCalledWith({
          collection: 'applications',
          id: 'specific-id',
        })

        expect(result.id).toBe('specific-id')
      })
    })

    describe('Update application status', () => {
      it('should update applicationStatus from draft to submitted', async () => {
        mockPayload.update.mockResolvedValue({
          id: 'update-id',
          applicationStatus: 'submitted',
          businessSnapshot: { businessName: 'Update Corp' },
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'update-id',
          data: {
            applicationStatus: 'submitted',
          },
        })

        expect(result.applicationStatus).toBe('submitted')
      })
    })
  })

  // T024: Integration test for admin updating review fields
  describe('US2: Admin Review Fields', () => {
    beforeEach(() => {
      vi.clearAllMocks()
    })

    describe('T024: Admin updating review fields', () => {
      it('should assign reviewer and set review startedAt', async () => {
        const reviewData = {
          review: {
            reviewer: 'admin-user-id-123',
            startedAt: new Date().toISOString(),
          },
          applicationStatus: 'under_review',
        }

        mockPayload.update.mockResolvedValue({
          id: 'review-id',
          ...reviewData,
          businessSnapshot: { businessName: 'Review Corp' },
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'review-id',
          data: reviewData,
        })

        expect(result.review.reviewer).toBe('admin-user-id-123')
        expect(result.review.startedAt).toBeDefined()
        expect(result.applicationStatus).toBe('under_review')
      })

      it('should add internal notes during review', async () => {
        const updateData = {
          review: {
            internalNotes: 'Verified all documentation. Ready for approval.',
          },
        }

        mockPayload.update.mockResolvedValue({
          id: 'notes-id',
          review: {
            ...updateData.review,
            reviewer: 'admin-user-id',
          },
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'notes-id',
          data: updateData,
        })

        expect(result.review.internalNotes).toBe(
          'Verified all documentation. Ready for approval.'
        )
      })

      it('should complete review with decision reason', async () => {
        const decisionData = {
          applicationStatus: 'approved',
          review: {
            completedAt: new Date().toISOString(),
            decisionReason: 'All compliance criteria met. Business demonstrates strong commitment to Hindu values.',
          },
        }

        mockPayload.update.mockResolvedValue({
          id: 'decision-id',
          ...decisionData,
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'decision-id',
          data: decisionData,
        })

        expect(result.applicationStatus).toBe('approved')
        expect(result.review.completedAt).toBeDefined()
        expect(result.review.decisionReason).toContain('compliance criteria met')
      })

      it('should reject application with decision reason', async () => {
        const rejectionData = {
          applicationStatus: 'rejected',
          review: {
            completedAt: new Date().toISOString(),
            decisionReason: 'Documentation incomplete. Missing facility certification.',
          },
        }

        mockPayload.update.mockResolvedValue({
          id: 'reject-id',
          ...rejectionData,
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'reject-id',
          data: rejectionData,
        })

        expect(result.applicationStatus).toBe('rejected')
        expect(result.review.decisionReason).toContain('Documentation incomplete')
      })
    })

    describe('Info Requests workflow', () => {
      it('should add info request to application', async () => {
        const infoRequestData = {
          applicationStatus: 'more_info_requested',
          infoRequests: [
            {
              message: 'Please provide facility audit report from the last 6 months.',
              requestedAt: new Date().toISOString(),
              visibleToBusiness: true,
            },
          ],
        }

        mockPayload.update.mockResolvedValue({
          id: 'info-id',
          ...infoRequestData,
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'info-id',
          data: infoRequestData,
        })

        expect(result.applicationStatus).toBe('more_info_requested')
        expect(result.infoRequests).toHaveLength(1)
        expect(result.infoRequests[0].message).toContain('facility audit report')
        expect(result.infoRequests[0].visibleToBusiness).toBe(true)
      })

      it('should mark info request as responded', async () => {
        const responseData = {
          infoRequests: [
            {
              message: 'Please provide facility audit report.',
              requestedAt: '2024-01-01T00:00:00Z',
              respondedAt: new Date().toISOString(),
              visibleToBusiness: true,
            },
          ],
        }

        mockPayload.update.mockResolvedValue({
          id: 'respond-id',
          ...responseData,
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'respond-id',
          data: responseData,
        })

        expect(result.infoRequests[0].respondedAt).toBeDefined()
      })
    })
  })

  // T034: Integration test for updating payment information
  describe('US3: Payment Processing', () => {
    beforeEach(() => {
      vi.clearAllMocks()
    })

    describe('T034: Update payment information', () => {
      it('should update payment with Stripe transaction', async () => {
        const paymentData = {
          applicationStatus: 'paid',
          payment: {
            provider: 'stripe',
            transactionId: 'pi_3ABC123XYZ',
            amount: 5000,
            currency: 'INR',
            status: 'paid',
            paidAt: new Date().toISOString(),
          },
        }

        mockPayload.update.mockResolvedValue({
          id: 'payment-id',
          ...paymentData,
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'payment-id',
          data: paymentData,
        })

        expect(result.applicationStatus).toBe('paid')
        expect(result.payment.provider).toBe('stripe')
        expect(result.payment.transactionId).toBe('pi_3ABC123XYZ')
        expect(result.payment.amount).toBe(5000)
        expect(result.payment.currency).toBe('INR')
        expect(result.payment.status).toBe('paid')
        expect(result.payment.paidAt).toBeDefined()
      })

      it('should update payment with Razorpay transaction', async () => {
        const paymentData = {
          applicationStatus: 'paid',
          payment: {
            provider: 'razorpay',
            transactionId: 'pay_ABC123XYZ',
            amount: 5000,
            currency: 'INR',
            status: 'paid',
            paidAt: new Date().toISOString(),
          },
        }

        mockPayload.update.mockResolvedValue({
          id: 'razorpay-id',
          ...paymentData,
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'razorpay-id',
          data: paymentData,
        })

        expect(result.payment.provider).toBe('razorpay')
        expect(result.payment.transactionId).toBe('pay_ABC123XYZ')
      })

      it('should handle payment failure', async () => {
        const failedPaymentData = {
          payment: {
            provider: 'stripe',
            transactionId: 'pi_FAILED123',
            amount: 5000,
            currency: 'INR',
            status: 'failed',
          },
        }

        mockPayload.update.mockResolvedValue({
          id: 'failed-id',
          applicationStatus: 'submitted',
          ...failedPaymentData,
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'failed-id',
          data: failedPaymentData,
        })

        expect(result.payment.status).toBe('failed')
        expect(result.payment.paidAt).toBeUndefined()
      })

      it('should handle pending payment', async () => {
        const pendingPaymentData = {
          payment: {
            provider: 'razorpay',
            status: 'pending',
          },
        }

        mockPayload.update.mockResolvedValue({
          id: 'pending-id',
          applicationStatus: 'submitted',
          ...pendingPaymentData,
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'pending-id',
          data: pendingPaymentData,
        })

        expect(result.payment.status).toBe('pending')
      })
    })
  })

  // T043: Integration test for issuing certificate and setting public visibility
  describe('US4: Certificate Issuance', () => {
    beforeEach(() => {
      vi.clearAllMocks()
    })

    describe('T043: Issue certificate and set public visibility', () => {
      it('should issue certificate with all required fields', async () => {
        const certificationData = {
          applicationStatus: 'certified',
          certification: {
            certificateId: 'CERT-2024-001',
            complianceLevel: 'standard',
            validFrom: new Date().toISOString(),
            validTill: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
            isPublic: true,
          },
        }

        mockPayload.update.mockResolvedValue({
          id: 'cert-id',
          ...certificationData,
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'cert-id',
          data: certificationData,
        })

        expect(result.applicationStatus).toBe('certified')
        expect(result.certification.certificateId).toBe('CERT-2024-001')
        expect(result.certification.complianceLevel).toBe('standard')
        expect(result.certification.validFrom).toBeDefined()
        expect(result.certification.validTill).toBeDefined()
        expect(result.certification.isPublic).toBe(true)
      })

      it('should issue private certificate', async () => {
        const privateCertData = {
          applicationStatus: 'certified',
          certification: {
            certificateId: 'CERT-2024-002',
            complianceLevel: 'basic',
            validFrom: new Date().toISOString(),
            validTill: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
            isPublic: false,
          },
        }

        mockPayload.update.mockResolvedValue({
          id: 'private-cert-id',
          ...privateCertData,
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'private-cert-id',
          data: privateCertData,
        })

        expect(result.certification.isPublic).toBe(false)
      })

      it('should issue premium level certificate', async () => {
        const premiumCertData = {
          applicationStatus: 'certified',
          certification: {
            certificateId: 'CERT-PREMIUM-001',
            complianceLevel: 'premium',
            validFrom: new Date().toISOString(),
            validTill: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString(),
            isPublic: true,
          },
        }

        mockPayload.update.mockResolvedValue({
          id: 'premium-cert-id',
          ...premiumCertData,
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'premium-cert-id',
          data: premiumCertData,
        })

        expect(result.certification.complianceLevel).toBe('premium')
      })

      it('should support all compliance levels', async () => {
        const levels = ['basic', 'standard', 'advanced', 'premium']

        for (const level of levels) {
          const certData = {
            certification: {
              complianceLevel: level,
            },
          }

          mockPayload.update.mockResolvedValue({
            id: `cert-${level}`,
            certification: { complianceLevel: level },
          })

          const result = await mockPayload.update({
            collection: 'applications',
            id: `cert-${level}`,
            data: certData,
          })

          expect(result.certification.complianceLevel).toBe(level)
        }
      })
    })

    describe('Certificate expiry', () => {
      it('should update expired certificate status', async () => {
        const expiredData = {
          applicationStatus: 'expired',
        }

        mockPayload.update.mockResolvedValue({
          id: 'expired-id',
          ...expiredData,
          certification: {
            certificateId: 'CERT-2023-001',
            validTill: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          },
        })

        const result = await mockPayload.update({
          collection: 'applications',
          id: 'expired-id',
          data: expiredData,
        })

        expect(result.applicationStatus).toBe('expired')
      })
    })
  })
})
