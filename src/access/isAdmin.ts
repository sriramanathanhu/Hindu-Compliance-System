import type { Access, FieldAccess } from 'payload'

/**
 * Access Control: isAdmin
 *
 * Checks if the current user has admin role.
 * Used for restricting access to admin-only fields and operations.
 *
 * @example
 * // Collection-level access
 * access: {
 *   read: isAdmin,
 *   update: isAdmin,
 * }
 *
 * @example
 * // Field-level access
 * {
 *   name: 'internalNotes',
 *   type: 'textarea',
 *   access: {
 *     read: isAdminFieldAccess,
 *     update: isAdminFieldAccess,
 *   },
 * }
 */

/**
 * Collection-level access control for admin users
 */
export const isAdmin: Access = ({ req: { user } }) => {
  // Check if user exists and has admin role
  if (!user) return false

  // Check for 'admin' in roles array (Payload CMS convention)
  if (Array.isArray(user.roles) && user.roles.includes('admin')) {
    return true
  }

  // Check for role property (alternative structure)
  if (user.role === 'admin') {
    return true
  }

  return false
}

/**
 * Field-level access control for admin users
 * Same logic as isAdmin but typed for field access
 */
export const isAdminFieldAccess: FieldAccess = ({ req: { user } }) => {
  if (!user) return false

  if (Array.isArray(user.roles) && user.roles.includes('admin')) {
    return true
  }

  if (user.role === 'admin') {
    return true
  }

  return false
}

export default isAdmin
