import type { CollectionConfig } from 'payload'
import { isInternalUser } from '../access/isInternalUser'

/**
 * Evidence Collection
 *
 * Secure document storage for certification application evidence.
 *
 * PURPOSE:
 * This collection stores uploaded documents that support certification
 * applications. Evidence files are used during the review process to
 * verify business claims and compliance with Hindu principles.
 *
 * DOCUMENT TYPES:
 * - governance_proof: Documents proving ownership/governance structure
 * - owner_id: Identity verification for business owners
 * - audit_doc: Audit reports and compliance documentation
 * - general: Other supporting documents
 *
 * ACCESS CONTROL:
 * - Internal users (admin, assessor, auditor) have full CRUD access
 * - Public/anonymous users cannot access this collection
 * - No direct public listing or download
 *
 * SECURITY:
 * - Files are stored securely and not publicly accessible
 * - Access is restricted to authenticated internal users only
 * - Audit trail maintained via uploadedBy and uploadedAt fields
 *
 * @module collections/Evidence
 */
const Evidence: CollectionConfig = {
  slug: 'evidence',
  upload: {
    staticDir: 'evidence',
    mimeTypes: [
      // PDF documents
      'application/pdf',
      // Images
      'image/jpeg',
      'image/png',
      'image/webp',
      // Microsoft Word documents
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      // OpenDocument formats
      'application/vnd.oasis.opendocument.text',
    ],
  },
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'purpose', 'uploadedBy', 'uploadedAt'],
    description: 'Secure document storage for certification evidence',
    group: 'Internal',
  },

  // ==========================================================================
  // COLLECTION-LEVEL ACCESS CONTROL
  // ==========================================================================
  access: {
    // Only internal users can read evidence files
    read: isInternalUser,
    // Only internal users can create/upload evidence
    create: isInternalUser,
    // Only internal users can update evidence metadata
    update: isInternalUser,
    // Only internal users can delete evidence
    delete: isInternalUser,
  },

  fields: [
    // ==========================================================================
    // METADATA - Upload tracking information
    // ==========================================================================
    {
      name: 'uploadedBy',
      type: 'text',
      admin: {
        description: 'Name or identifier of the person who uploaded this document',
      },
    },
    {
      name: 'uploadedAt',
      type: 'date',
      admin: {
        description: 'Date and time when this document was uploaded',
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },

    // ==========================================================================
    // CLASSIFICATION - Document purpose
    // ==========================================================================
    {
      name: 'purpose',
      type: 'select',
      admin: {
        description: 'Category of evidence this document represents',
      },
      options: [
        {
          label: 'Governance Proof',
          value: 'governance_proof',
        },
        {
          label: 'Owner ID',
          value: 'owner_id',
        },
        {
          label: 'Audit Document',
          value: 'audit_doc',
        },
        {
          label: 'General',
          value: 'general',
        },
      ],
      defaultValue: 'general',
    },
  ],

  // ==========================================================================
  // HOOKS - Lifecycle events
  // ==========================================================================
  hooks: {
    beforeChange: [
      // Auto-set uploadedAt on create if not provided
      ({ data, operation }) => {
        if (operation === 'create' && data && !data.uploadedAt) {
          data.uploadedAt = new Date().toISOString()
        }
        return data
      },
    ],
  },
}

export default Evidence
