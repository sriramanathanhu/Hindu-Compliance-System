/**
 * AuditLogs Collection
 *
 * Immutable audit trail for all certification workflow actions.
 * This collection ensures accountability, compliance, and data integrity
 * by logging every significant action in the certification process.
 *
 * Purpose:
 * - Regulatory Compliance: Maintains complete audit trail for compliance audits
 * - Accountability: Tracks which user performed each action
 * - Integrity: Provides tamper-evident record of all workflow changes
 * - Debugging: Enables investigation of issues in the certification process
 * - Analytics: Supports reporting on certification workflow metrics
 *
 * Logged Actions:
 * - status_changed: Any application status transition
 * - application_approved: Application passed review and approved
 * - application_rejected: Application failed review and rejected
 * - certificate_issued: Certificate generated and issued to business
 * - evidence_verified: Supporting documents verified by staff
 * - certification_expired: Certificate validity period ended
 *
 * Access Control:
 * - Only internal users (admin, assessor, auditor) can read logs
 * - Only internal users can create logs (system or manual entries)
 * - Public users have NO access to audit logs
 * - Logs should be treated as immutable (no updates/deletes in practice)
 *
 * @module collections/AuditLogs
 */

import type { CollectionConfig } from 'payload'
import { isInternalUser } from '../access/isInternalUser'

/**
 * AuditLogs Collection Configuration
 *
 * Stores immutable records of all certification workflow actions
 * for audit, compliance, and integrity purposes.
 */
const AuditLogs: CollectionConfig = {
  slug: 'audit_logs',
  timestamps: true,
  admin: {
    useAsTitle: 'action',
    defaultColumns: ['action', 'user', 'application', 'timestamp', 'createdAt'],
    description: 'Immutable audit trail of all certification workflow actions',
    group: 'Internal',
  },

  // ==========================================================================
  // ACCESS CONTROL - Internal users only
  // ==========================================================================
  // Audit logs are sensitive internal records. Only staff members with
  // internal roles (admin, assessor, auditor) can access this collection.
  // Public users and unauthenticated requests are denied all access.
  access: {
    read: isInternalUser,
    create: isInternalUser,
    // Update and delete are intentionally restrictive
    // Audit logs should be immutable for integrity
    update: ({ req: { user } }) => {
      // Only admins can update (for exceptional corrections)
      if (!user) return false
      return user.role === 'admin'
    },
    delete: ({ req: { user } }) => {
      // Only admins can delete (for data retention compliance)
      if (!user) return false
      return user.role === 'admin'
    },
  },

  fields: [
    // ==========================================================================
    // ACTION - Type of workflow action performed
    // ==========================================================================
    // Categorizes the audit log entry by the type of action taken.
    // Each action type corresponds to a significant workflow event.
    {
      name: 'action',
      type: 'select',
      required: true,
      admin: {
        description: 'Type of certification workflow action performed',
      },
      options: [
        {
          label: 'Status Changed',
          value: 'status_changed',
        },
        {
          label: 'Application Approved',
          value: 'application_approved',
        },
        {
          label: 'Application Rejected',
          value: 'application_rejected',
        },
        {
          label: 'Certificate Issued',
          value: 'certificate_issued',
        },
        {
          label: 'Evidence Verified',
          value: 'evidence_verified',
        },
        {
          label: 'Certification Expired',
          value: 'certification_expired',
        },
      ],
    },

    // ==========================================================================
    // USER - Staff member who performed the action
    // ==========================================================================
    // Links to the Users collection to identify which internal user
    // performed this action. Essential for accountability and audit trails.
    // May be null for system-generated actions (e.g., automated expiry).
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        description: 'Internal user who performed this action (null for system actions)',
      },
    },

    // ==========================================================================
    // APPLICATION - Related application record
    // ==========================================================================
    // Links to the Applications collection to identify which application
    // this action relates to. Most audit logs will have an associated application.
    {
      name: 'application',
      type: 'relationship',
      relationTo: 'applications',
      admin: {
        description: 'Application this action relates to',
      },
    },

    // ==========================================================================
    // LISTING - Related business listing (optional)
    // ==========================================================================
    // Links to the BusinessListings collection for actions that affect
    // the public directory entry. Optional because not all actions
    // result in or modify a public listing.
    {
      name: 'listing',
      type: 'relationship',
      relationTo: 'business_listings',
      admin: {
        description: 'Business listing affected by this action (if applicable)',
      },
    },

    // ==========================================================================
    // TIMESTAMP - When the action occurred
    // ==========================================================================
    // Records the exact time the action was performed. Defaults to
    // the current time when the log entry is created.
    {
      name: 'timestamp',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        description: 'When this action was performed',
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },

    // ==========================================================================
    // METADATA - Flexible JSON for action-specific details
    // ==========================================================================
    // Stores additional context specific to each action type.
    // Examples:
    // - status_changed: { previousStatus: 'draft', newStatus: 'submitted' }
    // - application_rejected: { reason: 'Incomplete documentation' }
    // - certificate_issued: { certificateId: 'CERT-2024-001', validTill: '...' }
    // - evidence_verified: { documentId: '...', verificationNotes: '...' }
    {
      name: 'metadata',
      type: 'json',
      admin: {
        description: 'Additional action-specific details (status changes, reasons, IDs, etc.)',
      },
    },
  ],

  // ==========================================================================
  // HOOKS - Auto-populate timestamp on create
  // ==========================================================================
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        // Ensure timestamp is set on create if not provided
        if (operation === 'create' && !data.timestamp) {
          return {
            ...data,
            timestamp: new Date().toISOString(),
          }
        }
        return data
      },
    ],
  },
}

export default AuditLogs
