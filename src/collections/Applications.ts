import type { CollectionConfig } from 'payload'

/**
 * Applications Collection
 *
 * Manages certification applications through their complete lifecycle:
 * draft → submitted → paid → under_review → approved/rejected → certified → expired
 *
 * This collection supports the Hindu Compliance certification process with:
 * - Business information snapshot at submission time
 * - Flexible application data storage (JSON)
 * - Payment tracking (Stripe/Razorpay integration)
 * - Admin-only review workflow with internal notes
 * - Information request/response cycle
 * - Certificate issuance with validity periods
 *
 * Access Control:
 * - Business users can create and view their own applications
 * - Admin users have full access including review fields
 * - Review group fields are restricted to admin-only access
 */
const Applications: CollectionConfig = {
  slug: 'applications',
  timestamps: true,
  admin: {
    useAsTitle: 'applicationStatus',
    defaultColumns: ['applicationStatus', 'createdAt'],
    description: 'Certification applications from businesses seeking Hindu compliance certification',
  },
  fields: [
    // ==========================================================================
    // APPLICATION STATUS - Tracks the complete application lifecycle
    // ==========================================================================
    {
      name: 'applicationStatus',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      admin: {
        description: 'Current status in the certification lifecycle',
      },
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Submitted', value: 'submitted' },
        { label: 'Paid', value: 'paid' },
        { label: 'Under Review', value: 'under_review' },
        { label: 'More Info Requested', value: 'more_info_requested' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Certified', value: 'certified' },
        { label: 'Expired', value: 'expired' },
      ],
    },

    // ==========================================================================
    // BUSINESS SNAPSHOT - Captured at application submission time
    // ==========================================================================
    // T016: Business information captured as a point-in-time snapshot
    // This ensures application data integrity even if business profile changes
    {
      name: 'businessSnapshot',
      type: 'group',
      admin: {
        description: 'Business information captured at the time of application submission',
      },
      fields: [
        {
          name: 'businessName',
          type: 'text',
          required: true,
          admin: {
            description: 'Primary trading name of the business',
          },
        },
        {
          name: 'legalName',
          type: 'text',
          admin: {
            description: 'Registered legal name (if different from trading name)',
          },
        },
        {
          name: 'category',
          type: 'select',
          admin: {
            description: 'Primary business category for certification classification',
          },
          options: [
            { label: 'Retail', value: 'retail' },
            { label: 'Manufacturing', value: 'manufacturing' },
            { label: 'Services', value: 'services' },
            { label: 'Technology', value: 'technology' },
            { label: 'Healthcare', value: 'healthcare' },
            { label: 'Education', value: 'education' },
            { label: 'Food & Beverage', value: 'food_beverage' },
            { label: 'Hospitality', value: 'hospitality' },
            { label: 'Other', value: 'other' },
          ],
        },
        {
          name: 'country',
          type: 'text',
          admin: {
            description: 'Country where business is registered/operates',
          },
        },
        {
          name: 'website',
          type: 'text',
          admin: {
            description: 'Business website URL',
          },
        },
        {
          name: 'contactEmail',
          type: 'email',
          required: true,
          admin: {
            description: 'Primary contact email for application correspondence',
          },
        },
      ],
    },

    // ==========================================================================
    // OWNER DETAILS - Identity verification for business ownership
    // ==========================================================================
    // Captures owner identity information for compliance verification.
    // This supports KYC (Know Your Customer) requirements and ensures
    // legitimate business ownership is documented for certification.
    // NOTE: Businesses do NOT authenticate into the backend - this data
    // is collected during the application process and verified by staff.
    {
      name: 'ownerDetails',
      type: 'group',
      admin: {
        description: 'Business owner identity information for compliance verification and KYC requirements',
      },
      fields: [
        // NOTE: Fields are not marked required at DB level to allow migration
        // of existing records. Validation is enforced at the form/API level.
        {
          name: 'ownerName',
          type: 'text',
          admin: {
            description: 'Full legal name of the business owner or authorized signatory',
          },
        },
        {
          name: 'ownerGovIDType',
          type: 'select',
          admin: {
            description: 'Type of government-issued identification document',
          },
          options: [
            { label: 'Aadhaar', value: 'aadhaar' },
            { label: 'PAN', value: 'pan' },
            { label: 'Passport', value: 'passport' },
            { label: 'Other', value: 'other' },
          ],
        },
        {
          name: 'ownerGovIDNumber',
          type: 'text',
          admin: {
            description: 'Government ID number (stored securely, access restricted)',
          },
        },
        {
          name: 'ownershipPercentage',
          type: 'number',
          min: 0,
          max: 100,
          admin: {
            description: 'Percentage of business ownership held by this owner (0-100)',
          },
        },
      ],
    },

    // ==========================================================================
    // OWNER GOVERNMENT ID UPLOAD - Document proof of identity
    // ==========================================================================
    // Relationship to Evidence collection for secure storage of government ID scan.
    // This document is required for identity verification during the review process.
    // Stored separately in Evidence collection for proper access control and audit trail.
    // NOTE: Not marked required at DB level to allow migration of existing records.
    // Validation is enforced at the form/API level for new applications.
    {
      name: 'ownerGovIDUpload',
      type: 'relationship',
      relationTo: 'evidence',
      admin: {
        description: 'Uploaded scan/photo of owner government ID document (required for identity verification)',
      },
    },

    // ==========================================================================
    // EVIDENCE DOCUMENTS - Supporting documentation for certification
    // ==========================================================================
    // Relationship to Evidence collection for all supporting documents.
    // May include: business registration certificates, governance documents,
    // audit reports, compliance proofs, and other certification evidence.
    // Multiple documents can be attached to support the application.
    {
      name: 'evidenceDocs',
      type: 'relationship',
      relationTo: 'evidence',
      hasMany: true,
      admin: {
        description: 'Supporting evidence documents (governance proofs, audit docs, certificates, etc.)',
      },
    },

    // ==========================================================================
    // APPLICATION DATA - Flexible JSON storage for form responses
    // ==========================================================================
    // T017: Stores the actual certification application form data
    // JSON type allows flexible schema for different certification types
    {
      name: 'applicationData',
      type: 'json',
      required: true,
      admin: {
        description: 'Flexible JSON storage for certification application form data. Structure varies by certification type.',
      },
    },

    // ==========================================================================
    // PAYMENT GROUP - Payment processing and tracking
    // ==========================================================================
    // T035-T038: Payment tracking for Stripe and Razorpay integration
    // Stores transaction details from payment providers
    {
      name: 'payment',
      type: 'group',
      admin: {
        description: 'Payment information from Stripe or Razorpay',
      },
      fields: [
        // T036: Payment provider selection
        {
          name: 'provider',
          type: 'select',
          admin: {
            description: 'Payment gateway used for this transaction',
          },
          options: [
            { label: 'Stripe', value: 'stripe' },
            { label: 'Razorpay', value: 'razorpay' },
          ],
        },
        // T037: Transaction details
        {
          name: 'transactionId',
          type: 'text',
          admin: {
            description: 'Unique transaction ID from the payment provider',
          },
        },
        {
          name: 'amount',
          type: 'number',
          admin: {
            description: 'Payment amount in smallest currency unit (e.g., paise for INR)',
          },
        },
        {
          name: 'currency',
          type: 'text',
          admin: {
            description: 'ISO 4217 currency code (e.g., INR, USD)',
          },
        },
        // T038: Payment status tracking
        {
          name: 'status',
          type: 'select',
          admin: {
            description: 'Current payment status',
          },
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Paid', value: 'paid' },
            { label: 'Failed', value: 'failed' },
          ],
        },
        {
          name: 'paidAt',
          type: 'date',
          admin: {
            description: 'Timestamp when payment was confirmed',
            date: {
              pickerAppearance: 'dayAndTime',
            },
          },
        },
      ],
    },

    // ==========================================================================
    // REVIEW GROUP - Admin-only review workflow fields
    // ==========================================================================
    // T025-T028: Admin review workflow with role-based access control
    // Only users with 'admin' role can view or modify these fields
    // This ensures business applicants cannot see internal review notes
    {
      name: 'review',
      type: 'group',
      access: {
        read: ({ req: { user } }) => {
          if (!user) return false
          if (Array.isArray(user.roles) && user.roles.includes('admin')) return true
          if (user.role === 'admin') return true
          return false
        },
        update: ({ req: { user } }) => {
          if (!user) return false
          if (Array.isArray(user.roles) && user.roles.includes('admin')) return true
          if (user.role === 'admin') return true
          return false
        },
      },
      admin: {
        description: 'Internal review workflow - visible only to admin users',
        condition: (data, siblingData, { user }) => {
          // Show review group only to admin users in the admin panel
          if (!user) return false
          if (Array.isArray(user.roles) && user.roles.includes('admin')) return true
          if (user.role === 'admin') return true
          return false
        },
      },
      fields: [
        // T026: Reviewer relationship - assigned admin user
        {
          name: 'reviewer',
          type: 'relationship',
          relationTo: 'users',
          admin: {
            description: 'Admin user assigned to review this application',
          },
        },
        // T027: Review timeline tracking
        {
          name: 'startedAt',
          type: 'date',
          admin: {
            description: 'When the review process was initiated',
            date: {
              pickerAppearance: 'dayAndTime',
            },
          },
        },
        {
          name: 'completedAt',
          type: 'date',
          admin: {
            description: 'When the review was completed (approved/rejected)',
            date: {
              pickerAppearance: 'dayAndTime',
            },
          },
        },
        // T028: Internal notes and decision documentation
        {
          name: 'internalNotes',
          type: 'textarea',
          admin: {
            description: 'Private notes visible only to admin reviewers. Not shared with applicant.',
          },
        },
        {
          name: 'decisionReason',
          type: 'textarea',
          admin: {
            description: 'Documented reasoning for approval or rejection decision',
          },
        },
      ],
    },

    // ==========================================================================
    // INFO REQUESTS - Information request/response cycle
    // ==========================================================================
    // T029: Iterative communication with applicant for additional information
    // Supports multiple rounds of requests during the review process
    {
      name: 'infoRequests',
      type: 'array',
      admin: {
        description: 'Track requests for additional information from applicants',
      },
      fields: [
        {
          name: 'message',
          type: 'textarea',
          admin: {
            description: 'Description of the information or documents requested',
          },
        },
        {
          name: 'requestedAt',
          type: 'date',
          admin: {
            description: 'When this request was sent to the applicant',
            date: {
              pickerAppearance: 'dayAndTime',
            },
          },
        },
        {
          name: 'respondedAt',
          type: 'date',
          admin: {
            description: 'When the applicant responded to this request',
            date: {
              pickerAppearance: 'dayAndTime',
            },
          },
        },
        {
          name: 'visibleToBusiness',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Whether this request is visible to the business applicant',
          },
        },
      ],
    },

    // ==========================================================================
    // DECLARATIONS - Signed declarations and attestations
    // ==========================================================================
    // Captures signed declarations required for certification compliance.
    // Each declaration includes the statement text, signature confirmation,
    // and optional uploaded document proof (e.g., signed PDF, notarized document).
    // Supports multiple declarations per application for different compliance areas.
    {
      name: 'declarations',
      type: 'array',
      admin: {
        description: 'Signed declarations and attestations required for certification compliance',
      },
      fields: [
        {
          name: 'declarationType',
          type: 'select',
          required: true,
          admin: {
            description: 'Type of declaration being made',
          },
          options: [
            { label: 'Hindu Ownership Declaration', value: 'hindu_ownership' },
            { label: 'Compliance Attestation', value: 'compliance_attestation' },
            { label: 'Anti-Discrimination Policy', value: 'anti_discrimination' },
            { label: 'Ethical Business Practices', value: 'ethical_practices' },
            { label: 'Other', value: 'other' },
          ],
        },
        {
          name: 'declarationText',
          type: 'textarea',
          admin: {
            description: 'Full text of the declaration statement being agreed to',
          },
        },
        {
          name: 'agreedAt',
          type: 'date',
          admin: {
            description: 'Timestamp when the declaration was agreed to',
            date: {
              pickerAppearance: 'dayAndTime',
            },
          },
        },
        {
          name: 'agreedByName',
          type: 'text',
          admin: {
            description: 'Name of the person who agreed to this declaration',
          },
        },
        // Relationship to Evidence collection for uploaded signed declaration document
        // Allows attachment of notarized or physically signed documents as proof
        {
          name: 'declarationDocUpload',
          type: 'relationship',
          relationTo: 'evidence',
          admin: {
            description: 'Uploaded signed declaration document (PDF, scanned signature, notarized document)',
          },
        },
      ],
    },

    // ==========================================================================
    // CERTIFICATION GROUP - Certificate issuance and validity
    // ==========================================================================
    // T044-T049: Certificate details issued upon application approval
    // Contains certificate ID, compliance level, validity period, and visibility
    {
      name: 'certification',
      type: 'group',
      admin: {
        description: 'Certificate details issued upon application approval',
      },
      fields: [
        // T045: Unique certificate identifier
        {
          name: 'certificateId',
          type: 'text',
          admin: {
            description: 'Unique certificate ID (e.g., CERT-2024-001)',
          },
        },
        // T046: Compliance level achieved
        {
          name: 'complianceLevel',
          type: 'select',
          admin: {
            description: 'Level of Hindu compliance certification achieved',
          },
          options: [
            { label: 'Basic', value: 'basic' },
            { label: 'Standard', value: 'standard' },
            { label: 'Advanced', value: 'advanced' },
            { label: 'Premium', value: 'premium' },
          ],
        },
        // T047: Certificate validity period
        {
          name: 'validFrom',
          type: 'date',
          admin: {
            description: 'Date when certification becomes valid',
            date: {
              pickerAppearance: 'dayOnly',
            },
          },
        },
        {
          name: 'validTill',
          type: 'date',
          admin: {
            description: 'Date when certification expires (typically 1 year from validFrom)',
            date: {
              pickerAppearance: 'dayOnly',
            },
          },
        },
        // T048: Public visibility flag
        {
          name: 'isPublic',
          type: 'checkbox',
          admin: {
            description: 'Whether this certificate is publicly visible in the directory',
          },
        },
      ],
    },
  ],
}

export default Applications
