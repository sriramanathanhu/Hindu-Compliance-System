import type { Access, FieldAccess } from 'payload'

/**
 * Access Control: isInternalUser
 *
 * Restricts access to internal system roles only.
 *
 * INTERNAL ROLES:
 * - admin: Full system access, can manage all collections
 * - assessor: Reviews and assesses certification applications
 * - auditor: Audits compliance and verifies certification integrity
 *
 * PURPOSE:
 * This access control function ensures that only authenticated internal
 * staff members can perform protected operations. Public users and
 * business applicants are denied access to internal-only functionality.
 *
 * USE CASES:
 * - CRUD operations on BusinessListings
 * - Publishing applications to the public directory
 * - Managing certification lifecycle
 * - Viewing source application links
 *
 * @example
 * // Collection-level access
 * access: {
 *   create: isInternalUser,
 *   update: isInternalUser,
 *   delete: isInternalUser,
 * }
 *
 * @example
 * // Field-level access
 * {
 *   name: 'publishedApplication',
 *   type: 'relationship',
 *   access: {
 *     read: isInternalUserFieldAccess,
 *     update: isInternalUserFieldAccess,
 *   },
 * }
 *
 * @module access/isInternalUser
 */

/**
 * List of internal role values recognized by the system
 */
export const INTERNAL_ROLES = ['admin', 'assessor', 'auditor'] as const
export type InternalRole = (typeof INTERNAL_ROLES)[number]

/**
 * Collection-level access control for internal users
 *
 * Returns true only if the requesting user has one of the internal roles.
 * Unauthenticated requests and non-internal users are denied.
 */
export const isInternalUser: Access = ({ req: { user } }) => {
  // Deny if no user is authenticated
  if (!user) return false

  // Check for roles array (Payload CMS convention for multiple roles)
  if (Array.isArray(user.roles)) {
    if (INTERNAL_ROLES.some((role) => user.roles.includes(role))) {
      return true
    }
  }

  // Check for single role property (alternative structure)
  if (typeof user.role === 'string') {
    if (INTERNAL_ROLES.includes(user.role as InternalRole)) {
      return true
    }
  }

  return false
}

/**
 * Field-level access control for internal users
 *
 * Same logic as isInternalUser but typed for field-level access.
 * Use this for restricting visibility or editability of specific fields.
 */
export const isInternalUserFieldAccess: FieldAccess = ({ req: { user } }) => {
  if (!user) return false

  if (Array.isArray(user.roles)) {
    if (INTERNAL_ROLES.some((role) => user.roles.includes(role))) {
      return true
    }
  }

  if (typeof user.role === 'string') {
    if (INTERNAL_ROLES.includes(user.role as InternalRole)) {
      return true
    }
  }

  return false
}

export default isInternalUser
