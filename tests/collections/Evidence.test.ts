/**
 * Evidence Collection Tests
 *
 * Tests for the secure document upload collection.
 * Verifies collection structure, field configurations, and access control.
 *
 * @module tests/collections/Evidence
 */

import { describe, it, expect } from 'vitest'
import Evidence from '../../src/collections/Evidence'

describe('Evidence Collection', () => {
  describe('Collection Configuration', () => {
    it('should have correct slug', () => {
      expect(Evidence.slug).toBe('evidence')
    })

    it('should be an upload collection', () => {
      expect(Evidence.upload).toBeDefined()
      expect(typeof Evidence.upload).toBe('object')
    })

    it('should have correct static directory', () => {
      const uploadConfig = Evidence.upload
      if (uploadConfig && typeof uploadConfig === 'object') {
        expect(uploadConfig.staticDir).toBe('evidence')
      }
    })

    it('should use filename as title', () => {
      expect(Evidence.admin?.useAsTitle).toBe('filename')
    })

    it('should have correct default columns', () => {
      expect(Evidence.admin?.defaultColumns).toEqual([
        'filename',
        'purpose',
        'uploadedBy',
        'uploadedAt',
      ])
    })

    it('should be in Internal group', () => {
      expect(Evidence.admin?.group).toBe('Internal')
    })
  })

  describe('Upload Configuration', () => {
    // Get upload config once with proper type narrowing
    const getUploadConfig = () => {
      const config = Evidence.upload
      if (config && typeof config === 'object') {
        return config
      }
      return null
    }

    it('should have mimeTypes defined', () => {
      const uploadConfig = getUploadConfig()
      expect(uploadConfig).not.toBeNull()
      if (uploadConfig) {
        expect(uploadConfig.mimeTypes).toBeDefined()
        expect(Array.isArray(uploadConfig.mimeTypes)).toBe(true)
      }
    })

    it('should allow PDF files', () => {
      const uploadConfig = getUploadConfig()
      if (uploadConfig) {
        expect(uploadConfig.mimeTypes).toContain('application/pdf')
      }
    })

    it('should allow JPEG images', () => {
      const uploadConfig = getUploadConfig()
      if (uploadConfig) {
        expect(uploadConfig.mimeTypes).toContain('image/jpeg')
      }
    })

    it('should allow PNG images', () => {
      const uploadConfig = getUploadConfig()
      if (uploadConfig) {
        expect(uploadConfig.mimeTypes).toContain('image/png')
      }
    })

    it('should allow WebP images', () => {
      const uploadConfig = getUploadConfig()
      if (uploadConfig) {
        expect(uploadConfig.mimeTypes).toContain('image/webp')
      }
    })

    it('should allow Microsoft Word documents', () => {
      const uploadConfig = getUploadConfig()
      if (uploadConfig) {
        expect(uploadConfig.mimeTypes).toContain('application/msword')
        expect(uploadConfig.mimeTypes).toContain(
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        )
      }
    })

    it('should allow OpenDocument text files', () => {
      const uploadConfig = getUploadConfig()
      if (uploadConfig) {
        expect(uploadConfig.mimeTypes).toContain(
          'application/vnd.oasis.opendocument.text'
        )
      }
    })
  })

  describe('Fields', () => {
    const fields = Evidence.fields

    it('should have uploadedBy text field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'uploadedBy')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'text')
    })

    it('should have uploadedAt date field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'uploadedAt')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'date')
    })

    it('should have purpose select field', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'purpose')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('type', 'select')
    })

    it('should have correct purpose options', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'purpose')
      expect(field).toBeDefined()

      if (field && 'options' in field) {
        const optionValues = field.options?.map((o) =>
          typeof o === 'object' ? o.value : o
        )
        expect(optionValues).toEqual([
          'governance_proof',
          'owner_id',
          'audit_doc',
          'general',
        ])
      }
    })

    it('should have general as default purpose', () => {
      const field = fields.find((f) => 'name' in f && f.name === 'purpose')
      expect(field).toBeDefined()
      expect(field).toHaveProperty('defaultValue', 'general')
    })
  })

  describe('Access Control', () => {
    it('should have read access defined', () => {
      expect(Evidence.access?.read).toBeDefined()
    })

    it('should have create access defined', () => {
      expect(Evidence.access?.create).toBeDefined()
    })

    it('should have update access defined', () => {
      expect(Evidence.access?.update).toBeDefined()
    })

    it('should have delete access defined', () => {
      expect(Evidence.access?.delete).toBeDefined()
    })

    describe('Access Control Functions', () => {
      it('should deny read access to unauthenticated users', () => {
        const readAccess = Evidence.access?.read as Function
        expect(readAccess({ req: { user: null } })).toBe(false)
      })

      it('should allow read access to admin users', () => {
        const readAccess = Evidence.access?.read as Function
        expect(readAccess({ req: { user: { role: 'admin' } } })).toBe(true)
      })

      it('should allow read access to assessor users', () => {
        const readAccess = Evidence.access?.read as Function
        expect(readAccess({ req: { user: { role: 'assessor' } } })).toBe(true)
      })

      it('should allow read access to auditor users', () => {
        const readAccess = Evidence.access?.read as Function
        expect(readAccess({ req: { user: { role: 'auditor' } } })).toBe(true)
      })

      it('should deny read access to non-internal users', () => {
        const readAccess = Evidence.access?.read as Function
        expect(readAccess({ req: { user: { role: 'business' } } })).toBe(false)
      })

      it('should deny create access to unauthenticated users', () => {
        const createAccess = Evidence.access?.create as Function
        expect(createAccess({ req: { user: null } })).toBe(false)
      })

      it('should allow create access to internal users', () => {
        const createAccess = Evidence.access?.create as Function
        expect(createAccess({ req: { user: { role: 'admin' } } })).toBe(true)
        expect(createAccess({ req: { user: { role: 'assessor' } } })).toBe(true)
        expect(createAccess({ req: { user: { role: 'auditor' } } })).toBe(true)
      })
    })
  })

  describe('Hooks', () => {
    it('should have beforeChange hooks', () => {
      expect(Evidence.hooks?.beforeChange).toBeDefined()
      expect(Evidence.hooks?.beforeChange).toHaveLength(1)
    })

    it('should auto-set uploadedAt on create', () => {
      const hook = Evidence.hooks?.beforeChange?.[0]
      expect(hook).toBeDefined()

      if (hook) {
        const data = { purpose: 'general' }
        const result = hook({
          data,
          operation: 'create',
          req: {} as never,
          originalDoc: undefined,
          collection: {} as never,
          context: {} as never,
        })
        expect(result.uploadedAt).toBeDefined()
        expect(typeof result.uploadedAt).toBe('string')
      }
    })

    it('should not overwrite existing uploadedAt', () => {
      const hook = Evidence.hooks?.beforeChange?.[0]
      expect(hook).toBeDefined()

      if (hook) {
        const existingDate = '2024-01-01T00:00:00.000Z'
        const data = { purpose: 'general', uploadedAt: existingDate }
        const result = hook({
          data,
          operation: 'create',
          req: {} as never,
          originalDoc: undefined,
          collection: {} as never,
          context: {} as never,
        })
        expect(result.uploadedAt).toBe(existingDate)
      }
    })

    it('should not set uploadedAt on update', () => {
      const hook = Evidence.hooks?.beforeChange?.[0]
      expect(hook).toBeDefined()

      if (hook) {
        const data = { purpose: 'audit_doc' }
        const result = hook({
          data,
          operation: 'update',
          req: {} as never,
          originalDoc: undefined,
          collection: {} as never,
          context: {} as never,
        })
        expect(result.uploadedAt).toBeUndefined()
      }
    })
  })
})
