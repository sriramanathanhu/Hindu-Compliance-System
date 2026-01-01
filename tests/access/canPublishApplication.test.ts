/**
 * canPublishApplication Access Control Tests
 *
 * Tests for the publishing authorization access control helper.
 * Verifies correct identification of roles authorized to publish applications.
 *
 * @module tests/access/canPublishApplication
 */

import { describe, it, expect } from 'vitest'
import {
  canPublishApplication,
  canPublishApplicationFieldAccess,
  isPublishingRole,
  PUBLISHING_ROLES,
} from '../../src/access/canPublishApplication'

describe('canPublishApplication Access Control', () => {
  describe('PUBLISHING_ROLES constant', () => {
    it('should include admin role', () => {
      expect(PUBLISHING_ROLES).toContain('admin')
    })

    it('should include assessor role', () => {
      expect(PUBLISHING_ROLES).toContain('assessor')
    })

    it('should include auditor role', () => {
      expect(PUBLISHING_ROLES).toContain('auditor')
    })

    it('should have exactly 3 roles', () => {
      expect(PUBLISHING_ROLES).toHaveLength(3)
    })
  })

  describe('canPublishApplication function', () => {
    it('should deny access when no user is authenticated', () => {
      const result = canPublishApplication({ req: { user: null } } as never)
      expect(result).toBe(false)
    })

    it('should deny access when user is undefined', () => {
      const result = canPublishApplication({ req: { user: undefined } } as never)
      expect(result).toBe(false)
    })

    describe('Single role property', () => {
      it('should allow admin role', () => {
        const result = canPublishApplication({ req: { user: { role: 'admin' } } } as never)
        expect(result).toBe(true)
      })

      it('should allow assessor role', () => {
        const result = canPublishApplication({ req: { user: { role: 'assessor' } } } as never)
        expect(result).toBe(true)
      })

      it('should allow auditor role', () => {
        const result = canPublishApplication({ req: { user: { role: 'auditor' } } } as never)
        expect(result).toBe(true)
      })

      it('should deny reviewer role', () => {
        const result = canPublishApplication({ req: { user: { role: 'reviewer' } } } as never)
        expect(result).toBe(false)
      })

      it('should deny business role', () => {
        const result = canPublishApplication({ req: { user: { role: 'business' } } } as never)
        expect(result).toBe(false)
      })
    })

    describe('Roles array property', () => {
      it('should allow admin in roles array', () => {
        const result = canPublishApplication({ req: { user: { roles: ['admin'] } } } as never)
        expect(result).toBe(true)
      })

      it('should allow assessor in roles array', () => {
        const result = canPublishApplication({
          req: { user: { roles: ['assessor'] } },
        } as never)
        expect(result).toBe(true)
      })

      it('should allow auditor in roles array', () => {
        const result = canPublishApplication({ req: { user: { roles: ['auditor'] } } } as never)
        expect(result).toBe(true)
      })

      it('should allow if at least one publishing role present', () => {
        const result = canPublishApplication({
          req: { user: { roles: ['business', 'admin'] } },
        } as never)
        expect(result).toBe(true)
      })

      it('should deny empty roles array', () => {
        const result = canPublishApplication({ req: { user: { roles: [] } } } as never)
        expect(result).toBe(false)
      })

      it('should deny non-publishing roles only', () => {
        const result = canPublishApplication({
          req: { user: { roles: ['business', 'reviewer'] } },
        } as never)
        expect(result).toBe(false)
      })
    })
  })

  describe('canPublishApplicationFieldAccess function', () => {
    it('should deny access when no user is authenticated', () => {
      const result = canPublishApplicationFieldAccess({ req: { user: null } } as never)
      expect(result).toBe(false)
    })

    it('should allow admin role', () => {
      const result = canPublishApplicationFieldAccess({
        req: { user: { role: 'admin' } },
      } as never)
      expect(result).toBe(true)
    })

    it('should allow assessor role', () => {
      const result = canPublishApplicationFieldAccess({
        req: { user: { role: 'assessor' } },
      } as never)
      expect(result).toBe(true)
    })

    it('should allow auditor role', () => {
      const result = canPublishApplicationFieldAccess({
        req: { user: { role: 'auditor' } },
      } as never)
      expect(result).toBe(true)
    })

    it('should deny non-publishing roles', () => {
      const result = canPublishApplicationFieldAccess({
        req: { user: { role: 'business' } },
      } as never)
      expect(result).toBe(false)
    })

    it('should support roles array format', () => {
      const result = canPublishApplicationFieldAccess({
        req: { user: { roles: ['auditor'] } },
      } as never)
      expect(result).toBe(true)
    })
  })

  describe('isPublishingRole utility function', () => {
    it('should return true for admin', () => {
      expect(isPublishingRole('admin')).toBe(true)
    })

    it('should return true for assessor', () => {
      expect(isPublishingRole('assessor')).toBe(true)
    })

    it('should return true for auditor', () => {
      expect(isPublishingRole('auditor')).toBe(true)
    })

    it('should return false for reviewer', () => {
      expect(isPublishingRole('reviewer')).toBe(false)
    })

    it('should return false for business', () => {
      expect(isPublishingRole('business')).toBe(false)
    })

    it('should return false for empty string', () => {
      expect(isPublishingRole('')).toBe(false)
    })

    it('should return false for random string', () => {
      expect(isPublishingRole('random')).toBe(false)
    })
  })
})
