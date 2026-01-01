/**
 * BusinessListings Collection Tests
 *
 * Tests for the public directory of certified Hindu-compliant businesses.
 * Verifies collection structure, field configurations, and access control logic.
 *
 * @module tests/collections/BusinessListings
 */

import { describe, it, expect } from 'vitest'
import BusinessListings from '../../src/collections/BusinessListings'

describe('BusinessListings Collection', () => {
  describe('Collection Configuration', () => {
    it('should have correct slug', () => {
      expect(BusinessListings.slug).toBe('business_listings')
    })

    it('should have timestamps enabled', () => {
      expect(BusinessListings.timestamps).toBe(true)
    })

    it('should use businessName as title', () => {
      expect(BusinessListings.admin?.useAsTitle).toBe('businessName')
    })

    it('should have correct default columns', () => {
      expect(BusinessListings.admin?.defaultColumns).toEqual([
        'businessName',
        'complianceLevel',
        'country',
        'isActive',
        'validTill',
      ])
    })

    it('should be in Public Directory group', () => {
      expect(BusinessListings.admin?.group).toBe('Public Directory')
    })
  })

  describe('Business Identity Fields', () => {
    const fields = BusinessListings.fields

    it('should have required businessName field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'businessName')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('required', true)
      expect(field).toHaveProperty('type', 'text')
    })

    it('should have required unique slug field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'slug')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('required', true)
      expect(field).toHaveProperty('unique', true)
      expect(field).toHaveProperty('type', 'text')
    })

    it('should have category field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'category')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'text')
    })
  })

  describe('Location Fields', () => {
    const fields = BusinessListings.fields

    it('should have required country field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'country')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('required', true)
      expect(field).toHaveProperty('type', 'text')
    })

    it('should have state field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'state')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'text')
    })

    it('should have city field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'city')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'text')
    })
  })

  describe('Contact Fields', () => {
    const fields = BusinessListings.fields

    it('should have website field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'website')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'text')
    })

    it('should have contactEmail field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'contactEmail')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'email')
    })
  })

  describe('Certification Fields', () => {
    const fields = BusinessListings.fields

    it('should have complianceLevel select field with correct options', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'complianceLevel')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'select')

      if (field && 'options' in field) {
        const optionValues = field.options?.map((o) =>
          typeof o === 'object' ? o.value : o
        )
        expect(optionValues).toEqual(['basic', 'standard', 'advanced', 'premium'])
      }
    })

    it('should have required unique certificateId field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'certificateId')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('required', true)
      expect(field).toHaveProperty('unique', true)
      expect(field).toHaveProperty('type', 'text')
    })

    it('should have validFrom date field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'validFrom')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'date')
    })

    it('should have validTill date field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'validTill')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'date')
    })
  })

  describe('Visibility Fields', () => {
    const fields = BusinessListings.fields

    it('should have isPublic checkbox with default true', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'isPublic')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'checkbox')
      expect(field).toHaveProperty('defaultValue', true)
    })

    it('should have isActive checkbox with default true', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'isActive')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'checkbox')
      expect(field).toHaveProperty('defaultValue', true)
    })
  })

  describe('Source Traceability', () => {
    const fields = BusinessListings.fields

    it('should have publishedApplication relationship to applications', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'publishedApplication')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'relationship')
      expect(field).toHaveProperty('relationTo', 'applications')
    })

    it('should have field-level access on publishedApplication', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'publishedApplication')
      expect(field).toBeDefined()
      if (field && 'access' in field) {
        expect(field.access).toHaveProperty('read')
        expect(field.access).toHaveProperty('update')
      }
    })
  })

  describe('Slug Validation', () => {
    const fields = BusinessListings.fields
    const slugField = fields.find((f) => 'name' in f && f.name === 'slug')

    it('should have validate function', () => {
      expect(slugField).toBeDefined()
      expect(slugField).toHaveProperty('validate')
    })

    it('should reject empty slugs', () => {
      if (slugField && 'validate' in slugField && typeof slugField.validate === 'function') {
        const result = slugField.validate(null, {} as never)
        expect(result).toBe('Slug is required')
      }
    })

    it('should reject invalid slug formats', () => {
      if (slugField && 'validate' in slugField && typeof slugField.validate === 'function') {
        expect(slugField.validate('UPPERCASE', {} as never)).toContain('lowercase')
        expect(slugField.validate('has spaces', {} as never)).toContain('lowercase')
        expect(slugField.validate('has_underscores', {} as never)).toContain('lowercase')
      }
    })

    it('should accept valid slug formats', () => {
      if (slugField && 'validate' in slugField && typeof slugField.validate === 'function') {
        expect(slugField.validate('valid-slug', {} as never)).toBe(true)
        expect(slugField.validate('another-valid-123', {} as never)).toBe(true)
        expect(slugField.validate('simple', {} as never)).toBe(true)
      }
    })
  })

  describe('Access Control', () => {
    it('should have read access defined', () => {
      expect(BusinessListings.access?.read).toBeDefined()
      expect(typeof BusinessListings.access?.read).toBe('function')
    })

    it('should have create access defined', () => {
      expect(BusinessListings.access?.create).toBeDefined()
    })

    it('should have update access defined', () => {
      expect(BusinessListings.access?.update).toBeDefined()
    })

    it('should have delete access defined', () => {
      expect(BusinessListings.access?.delete).toBeDefined()
    })

    describe('Read Access Logic', () => {
      const readAccess = BusinessListings.access?.read as Function

      it('should allow admin full read access', () => {
        const result = readAccess({ req: { user: { role: 'admin' } } })
        expect(result).toBe(true)
      })

      it('should allow assessor full read access', () => {
        const result = readAccess({ req: { user: { role: 'assessor' } } })
        expect(result).toBe(true)
      })

      it('should allow auditor full read access', () => {
        const result = readAccess({ req: { user: { role: 'auditor' } } })
        expect(result).toBe(true)
      })

      it('should return query constraints for unauthenticated users', () => {
        const result = readAccess({ req: { user: null } })
        expect(result).toEqual({
          and: [{ isPublic: { equals: true } }, { isActive: { equals: true } }],
        })
      })

      it('should return query constraints for non-internal users', () => {
        const result = readAccess({ req: { user: { role: 'business' } } })
        expect(result).toEqual({
          and: [{ isPublic: { equals: true } }, { isActive: { equals: true } }],
        })
      })

      it('should support roles array format', () => {
        const result = readAccess({ req: { user: { roles: ['admin'] } } })
        expect(result).toBe(true)
      })
    })
  })

  describe('Hooks', () => {
    it('should have beforeChange hooks', () => {
      expect(BusinessListings.hooks?.beforeChange).toBeDefined()
      expect(BusinessListings.hooks?.beforeChange).toHaveLength(1)
    })

    it('should auto-generate slug on create', () => {
      const hook = BusinessListings.hooks?.beforeChange?.[0]
      expect(hook).toBeDefined()

      if (hook) {
        const data = { businessName: 'Vedic Foods Pvt Ltd' }
        const result = hook({
          data,
          operation: 'create',
          req: {} as never,
          originalDoc: undefined,
          collection: {} as never,
          context: {} as never,
        })
        expect(result.slug).toBe('vedic-foods-pvt-ltd')
      }
    })

    it('should not overwrite existing slug', () => {
      const hook = BusinessListings.hooks?.beforeChange?.[0]
      expect(hook).toBeDefined()

      if (hook) {
        const data = { businessName: 'Vedic Foods Pvt Ltd', slug: 'custom-slug' }
        const result = hook({
          data,
          operation: 'create',
          req: {} as never,
          originalDoc: undefined,
          collection: {} as never,
          context: {} as never,
        })
        expect(result.slug).toBe('custom-slug')
      }
    })

    it('should not generate slug on update', () => {
      const hook = BusinessListings.hooks?.beforeChange?.[0]
      expect(hook).toBeDefined()

      if (hook) {
        const data = { businessName: 'Vedic Foods Pvt Ltd' }
        const result = hook({
          data,
          operation: 'update',
          req: {} as never,
          originalDoc: undefined,
          collection: {} as never,
          context: {} as never,
        })
        expect(result.slug).toBeUndefined()
      }
    })
  })
})
