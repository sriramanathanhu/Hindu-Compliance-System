import type { CollectionConfig, Where } from 'payload'
import { isInternalUser, isInternalUserFieldAccess } from '../access/isInternalUser'

/**
 * BusinessListings Collection
 *
 * Public directory of certified Hindu-compliant businesses.
 *
 * PURPOSE:
 * This collection serves as the public-facing directory of businesses that have
 * successfully completed the Hindu Compliance certification process. Only businesses
 * with approved or certified Applications are published here.
 *
 * TRUST & AUDIT INTEGRITY:
 * - Each listing is linked to its source Application via publishedApplication
 * - certificateId provides unique, traceable identification
 * - validFrom/validTill ensure time-bounded certification validity
 * - isActive allows soft-deactivation for expired/revoked certifications
 * - isPublic controls visibility in the public directory
 *
 * ACCESS CONTROL:
 * - Internal roles (admin, assessor, auditor) have full CRUD access
 * - Public/anonymous users can only READ listings where:
 *   - isPublic = true (business opted for public visibility)
 *   - isActive = true (certification is current and valid)
 *
 * DATA FLOW:
 * 1. Business submits Application → goes through review workflow
 * 2. Application reaches 'approved' or 'certified' status
 * 3. Internal script publishes to BusinessListings
 * 4. Listing appears in public directory
 * 5. On expiration, isActive is set to false, Application status → 'expired'
 *
 * @module collections/BusinessListings
 */
const BusinessListings: CollectionConfig = {
  slug: 'business_listings',
  timestamps: true,
  admin: {
    useAsTitle: 'businessName',
    defaultColumns: ['businessName', 'complianceLevel', 'country', 'isActive', 'validTill'],
    description: 'Public directory of certified Hindu-compliant businesses',
    group: 'Public Directory',
  },

  // ==========================================================================
  // COLLECTION-LEVEL ACCESS CONTROL
  // ==========================================================================
  access: {
    // Internal users have full read access
    // Public users can only read active, public listings
    read: ({ req: { user } }) => {
      // Internal users (admin, assessor, auditor) can read all listings
      if (user) {
        const roles = Array.isArray(user.roles) ? user.roles : []
        const role = user.role as string | undefined
        const internalRoles = ['admin', 'assessor', 'auditor']

        if (internalRoles.some((r) => roles.includes(r) || role === r)) {
          return true
        }
      }

      // Public access: only active and public listings
      const publicQuery: Where = {
        and: [{ isPublic: { equals: true } }, { isActive: { equals: true } }],
      }
      return publicQuery
    },

    // Only internal users can create, update, or delete
    create: isInternalUser,
    update: isInternalUser,
    delete: isInternalUser,
  },

  fields: [
    // ==========================================================================
    // BUSINESS IDENTITY - Core identifying information
    // ==========================================================================
    {
      name: 'businessName',
      type: 'text',
      required: true,
      admin: {
        description: 'Primary trading name of the certified business',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'URL-friendly unique identifier (e.g., vedic-foods-pvt-ltd)',
      },
      validate: (value: string | null | undefined) => {
        if (!value) return 'Slug is required'
        // Validate slug format: lowercase, alphanumeric, hyphens only
        const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
        if (!slugRegex.test(value)) {
          return 'Slug must be lowercase alphanumeric with hyphens only (e.g., my-business-name)'
        }
        return true
      },
    },
    {
      name: 'category',
      type: 'text',
      admin: {
        description: 'Business category/industry classification',
      },
    },

    // ==========================================================================
    // LOCATION - Geographic information for directory filtering
    // ==========================================================================
    {
      name: 'country',
      type: 'text',
      required: true,
      admin: {
        description: 'Country where the business operates',
      },
    },
    {
      name: 'state',
      type: 'text',
      admin: {
        description: 'State or province',
      },
    },
    {
      name: 'city',
      type: 'text',
      admin: {
        description: 'City or locality',
      },
    },

    // ==========================================================================
    // CONTACT - Public contact information
    // ==========================================================================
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
      admin: {
        description: 'Public contact email for the business',
      },
    },

    // ==========================================================================
    // CERTIFICATION - Compliance level and certificate details
    // ==========================================================================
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
    {
      name: 'certificateId',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Unique certificate identifier (e.g., CERT-2024-001)',
      },
    },

    // ==========================================================================
    // VALIDITY - Certification time boundaries
    // ==========================================================================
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
        description: 'Date when certification expires',
        date: {
          pickerAppearance: 'dayOnly',
        },
      },
    },

    // ==========================================================================
    // VISIBILITY & STATUS - Directory control flags
    // ==========================================================================
    {
      name: 'isPublic',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Whether this listing is visible in the public directory',
      },
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Whether this certification is currently active (false = expired or revoked)',
      },
    },

    // ==========================================================================
    // SOURCE TRACEABILITY - Link to original application
    // ==========================================================================
    {
      name: 'publishedApplication',
      type: 'relationship',
      relationTo: 'applications',
      admin: {
        description: 'The source Application record from which this listing was published',
      },
      // Only internal users can view the source application link
      access: {
        read: isInternalUserFieldAccess,
        update: isInternalUserFieldAccess,
      },
    },
  ],

  // ==========================================================================
  // HOOKS - Lifecycle events
  // ==========================================================================
  hooks: {
    beforeChange: [
      // Auto-generate slug from businessName if not provided
      ({ data, operation }) => {
        if (operation === 'create' && data && !data.slug && data.businessName) {
          data.slug = data.businessName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
        }
        return data
      },
    ],
  },
}

export default BusinessListings
