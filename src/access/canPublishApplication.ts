import type { Access, FieldAccess } from 'payload'

/**
 * Access Control: canPublishApplication
 *
 * Restricts application publishing to authorized internal roles.
 *
 * AUTHORIZED ROLES:
 * - admin: Full system authority, can publish any application
 * - assessor: Reviews applications and can publish approved ones
 * - auditor: Audits compliance and can publish certified ones
 *
 * PURPOSE:
 * Publishing an application to the public BusinessListings directory is
 * a significant action that affects public trust. Only authorized internal
 * roles can perform this operation to ensure:
 *
 * 1. QUALITY CONTROL: Only properly reviewed applications are published
 * 2. ACCOUNTABILITY: Publishing actions are traceable to authorized users
 * 3. TRUST INTEGRITY: Public directory maintains certification standards
 *
 * USE CASES:
 * - Publishing approved/certified applications to BusinessListings
 * - Creating new entries in the public directory
 * - Updating or correcting published listings
 *
 * @example
 * // Used in publishing script to verify user authorization
 * if (!canPublishApplication({ req })) {
 *   throw new Error('Unauthorized to publish applications')
 * }
 *
 * @example
 * // Collection-level access for publishing operations
 * access: {
 *   create: canPublishApplication,
 * }
 *
 * @module access/canPublishApplication
 */

/**
 * List of roles authorized to publish applications
 */
export const PUBLISHING_ROLES = ['admin', 'assessor', 'auditor'] as const
export type PublishingRole = (typeof PUBLISHING_ROLES)[number]

/**
 * Collection-level access control for publishing applications
 *
 * Returns true only if the requesting user has a role authorized
 * to publish applications to the public directory.
 */
export const canPublishApplication: Access = ({ req: { user } }) => {
  // Deny if no user is authenticated
  if (!user) return false

  // Check for roles array (Payload CMS convention for multiple roles)
  if (Array.isArray(user.roles)) {
    if (PUBLISHING_ROLES.some((role) => user.roles.includes(role))) {
      return true
    }
  }

  // Check for single role property (alternative structure)
  if (typeof user.role === 'string') {
    if (PUBLISHING_ROLES.includes(user.role as PublishingRole)) {
      return true
    }
  }

  return false
}

/**
 * Field-level access control for publishing operations
 *
 * Same logic as canPublishApplication but typed for field-level access.
 */
export const canPublishApplicationFieldAccess: FieldAccess = ({ req: { user } }) => {
  if (!user) return false

  if (Array.isArray(user.roles)) {
    if (PUBLISHING_ROLES.some((role) => user.roles.includes(role))) {
      return true
    }
  }

  if (typeof user.role === 'string') {
    if (PUBLISHING_ROLES.includes(user.role as PublishingRole)) {
      return true
    }
  }

  return false
}

/**
 * Utility function to check if a given role can publish
 *
 * Useful for validation in scripts and API endpoints
 * where the user object may not be in standard Payload format.
 */
export function isPublishingRole(role: string): role is PublishingRole {
  return PUBLISHING_ROLES.includes(role as PublishingRole)
}

export default canPublishApplication
