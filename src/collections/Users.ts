import type { CollectionConfig } from 'payload'

/**
 * Users Collection
 *
 * Internal users for the Hindu Compliance Certification System.
 * Required by Payload CMS for authentication.
 *
 * INTERNAL ROLES:
 * - admin: Full system access, manages all collections and settings
 * - assessor: Reviews certification applications, can approve/reject
 * - auditor: Audits compliance, verifies certification integrity
 * - reviewer: Legacy role for basic review access (deprecated, use assessor)
 *
 * ACCESS MODEL:
 * - Only internal staff have user accounts in Payload CMS
 * - Business applicants interact via public API endpoints only
 * - No business user authentication through Payload admin
 *
 * @module collections/Users
 */
const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role'],
    description: 'Internal system users (admin, assessor, auditor)',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      admin: {
        description: 'Full name of the user',
      },
    },
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Assessor', value: 'assessor' },
        { label: 'Auditor', value: 'auditor' },
        { label: 'Reviewer (Legacy)', value: 'reviewer' },
      ],
      defaultValue: 'assessor',
      required: true,
      admin: {
        description: 'User role determining access permissions',
      },
    },
  ],
}

export default Users
