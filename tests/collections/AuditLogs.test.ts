/**
 * AuditLogs Collection Tests
 *
 * Tests for the audit trail collection that logs all certification workflow actions.
 * Verifies collection structure, field configurations, access control, and hooks.
 *
 * @module tests/collections/AuditLogs
 */

import { describe, it, expect } from 'vitest'
import AuditLogs from '../../src/collections/AuditLogs'
import type { Field, SelectField } from 'payload'

// Helper to find a field by name
function findField(fields: Field[], name: string): Field | undefined {
  return fields.find((f) => 'name' in f && f.name === name)
}

describe('AuditLogs Collection', () => {
  describe('Collection Configuration', () => {
    it('should have correct slug', () => {
      expect(AuditLogs.slug).toBe('audit_logs')
    })

    it('should have timestamps enabled', () => {
      expect(AuditLogs.timestamps).toBe(true)
    })

    it('should use action as title', () => {
      expect(AuditLogs.admin?.useAsTitle).toBe('action')
    })

    it('should have correct default columns', () => {
      expect(AuditLogs.admin?.defaultColumns).toEqual([
        'action',
        'user',
        'application',
        'timestamp',
        'createdAt',
      ])
    })

    it('should be in Internal group', () => {
      expect(AuditLogs.admin?.group).toBe('Internal')
    })

    it('should have description', () => {
      expect(AuditLogs.admin?.description).toBeDefined()
      expect(AuditLogs.admin?.description).toContain('audit')
    })
  })

  describe('Action Field', () => {
    it('should have action field', () => {
      const actionField = findField(AuditLogs.fields, 'action')
      expect(actionField).toBeDefined()
      expect(actionField?.type).toBe('select')
    })

    it('should be required', () => {
      const actionField = findField(AuditLogs.fields, 'action')
      expect(actionField).toBeDefined()
      expect('required' in actionField! && actionField.required).toBe(true)
    })

    it('should have all required action options', () => {
      const actionField = findField(AuditLogs.fields, 'action') as SelectField
      expect(actionField).toBeDefined()

      const actionValues = actionField.options.map((opt) =>
        typeof opt === 'string' ? opt : opt.value
      )

      expect(actionValues).toContain('status_changed')
      expect(actionValues).toContain('application_approved')
      expect(actionValues).toContain('application_rejected')
      expect(actionValues).toContain('certificate_issued')
      expect(actionValues).toContain('evidence_verified')
      expect(actionValues).toContain('certification_expired')
    })

    it('should have exactly 6 action options', () => {
      const actionField = findField(AuditLogs.fields, 'action') as SelectField
      expect(actionField).toBeDefined()
      expect(actionField.options.length).toBe(6)
    })
  })

  describe('User Relationship Field', () => {
    it('should have user field', () => {
      const userField = findField(AuditLogs.fields, 'user')
      expect(userField).toBeDefined()
      expect(userField?.type).toBe('relationship')
    })

    it('should relate to users collection', () => {
      const userField = findField(AuditLogs.fields, 'user') as any
      expect(userField).toBeDefined()
      expect(userField.relationTo).toBe('users')
    })

    it('should not be required (allows system actions)', () => {
      const userField = findField(AuditLogs.fields, 'user')
      expect(userField).toBeDefined()
      expect('required' in userField! ? userField.required : false).toBe(false)
    })
  })

  describe('Application Relationship Field', () => {
    it('should have application field', () => {
      const applicationField = findField(AuditLogs.fields, 'application')
      expect(applicationField).toBeDefined()
      expect(applicationField?.type).toBe('relationship')
    })

    it('should relate to applications collection', () => {
      const applicationField = findField(AuditLogs.fields, 'application') as any
      expect(applicationField).toBeDefined()
      expect(applicationField.relationTo).toBe('applications')
    })

    it('should not be required', () => {
      const applicationField = findField(AuditLogs.fields, 'application')
      expect(applicationField).toBeDefined()
      expect('required' in applicationField! ? applicationField.required : false).toBe(false)
    })
  })

  describe('Listing Relationship Field', () => {
    it('should have listing field', () => {
      const listingField = findField(AuditLogs.fields, 'listing')
      expect(listingField).toBeDefined()
      expect(listingField?.type).toBe('relationship')
    })

    it('should relate to business_listings collection', () => {
      const listingField = findField(AuditLogs.fields, 'listing') as any
      expect(listingField).toBeDefined()
      expect(listingField.relationTo).toBe('business_listings')
    })

    it('should be optional', () => {
      const listingField = findField(AuditLogs.fields, 'listing')
      expect(listingField).toBeDefined()
      expect('required' in listingField! ? listingField.required : false).toBe(false)
    })
  })

  describe('Timestamp Field', () => {
    it('should have timestamp field', () => {
      const timestampField = findField(AuditLogs.fields, 'timestamp')
      expect(timestampField).toBeDefined()
      expect(timestampField?.type).toBe('date')
    })

    it('should be required', () => {
      const timestampField = findField(AuditLogs.fields, 'timestamp')
      expect(timestampField).toBeDefined()
      expect('required' in timestampField! && timestampField.required).toBe(true)
    })

    it('should have default value function', () => {
      const timestampField = findField(AuditLogs.fields, 'timestamp') as any
      expect(timestampField).toBeDefined()
      expect(timestampField.defaultValue).toBeDefined()
      expect(typeof timestampField.defaultValue).toBe('function')
    })

    it('should default to current time', () => {
      const timestampField = findField(AuditLogs.fields, 'timestamp') as any
      expect(timestampField).toBeDefined()

      const before = new Date().toISOString()
      const defaultValue = timestampField.defaultValue()
      const after = new Date().toISOString()

      expect(defaultValue >= before).toBe(true)
      expect(defaultValue <= after).toBe(true)
    })

    it('should use dayAndTime picker appearance', () => {
      const timestampField = findField(AuditLogs.fields, 'timestamp') as any
      expect(timestampField).toBeDefined()
      expect(timestampField.admin?.date?.pickerAppearance).toBe('dayAndTime')
    })
  })

  describe('Metadata Field', () => {
    it('should have metadata field', () => {
      const metadataField = findField(AuditLogs.fields, 'metadata')
      expect(metadataField).toBeDefined()
      expect(metadataField?.type).toBe('json')
    })

    it('should not be required', () => {
      const metadataField = findField(AuditLogs.fields, 'metadata')
      expect(metadataField).toBeDefined()
      expect('required' in metadataField! ? metadataField.required : false).toBe(false)
    })
  })

  describe('Access Control', () => {
    it('should have read access defined', () => {
      expect(AuditLogs.access?.read).toBeDefined()
    })

    it('should have create access defined', () => {
      expect(AuditLogs.access?.create).toBeDefined()
    })

    it('should have update access defined', () => {
      expect(AuditLogs.access?.update).toBeDefined()
    })

    it('should have delete access defined', () => {
      expect(AuditLogs.access?.delete).toBeDefined()
    })

    describe('Read Access', () => {
      it('should deny read to unauthenticated users', () => {
        const readAccess = AuditLogs.access?.read as Function
        expect(readAccess({ req: { user: null } })).toBe(false)
      })

      it('should allow read to admin users', () => {
        const readAccess = AuditLogs.access?.read as Function
        expect(readAccess({ req: { user: { role: 'admin' } } })).toBe(true)
      })

      it('should allow read to assessor users', () => {
        const readAccess = AuditLogs.access?.read as Function
        expect(readAccess({ req: { user: { role: 'assessor' } } })).toBe(true)
      })

      it('should allow read to auditor users', () => {
        const readAccess = AuditLogs.access?.read as Function
        expect(readAccess({ req: { user: { role: 'auditor' } } })).toBe(true)
      })

      it('should deny read to business users', () => {
        const readAccess = AuditLogs.access?.read as Function
        expect(readAccess({ req: { user: { role: 'business' } } })).toBe(false)
      })
    })

    describe('Create Access', () => {
      it('should deny create to unauthenticated users', () => {
        const createAccess = AuditLogs.access?.create as Function
        expect(createAccess({ req: { user: null } })).toBe(false)
      })

      it('should allow create to internal users', () => {
        const createAccess = AuditLogs.access?.create as Function
        expect(createAccess({ req: { user: { role: 'admin' } } })).toBe(true)
        expect(createAccess({ req: { user: { role: 'assessor' } } })).toBe(true)
        expect(createAccess({ req: { user: { role: 'auditor' } } })).toBe(true)
      })

      it('should deny create to business users', () => {
        const createAccess = AuditLogs.access?.create as Function
        expect(createAccess({ req: { user: { role: 'business' } } })).toBe(false)
      })
    })

    describe('Update Access (Restricted)', () => {
      it('should deny update to unauthenticated users', () => {
        const updateAccess = AuditLogs.access?.update as Function
        expect(updateAccess({ req: { user: null } })).toBe(false)
      })

      it('should allow update only to admin users', () => {
        const updateAccess = AuditLogs.access?.update as Function
        expect(updateAccess({ req: { user: { role: 'admin' } } })).toBe(true)
      })

      it('should deny update to assessor users', () => {
        const updateAccess = AuditLogs.access?.update as Function
        expect(updateAccess({ req: { user: { role: 'assessor' } } })).toBe(false)
      })

      it('should deny update to auditor users', () => {
        const updateAccess = AuditLogs.access?.update as Function
        expect(updateAccess({ req: { user: { role: 'auditor' } } })).toBe(false)
      })
    })

    describe('Delete Access (Restricted)', () => {
      it('should deny delete to unauthenticated users', () => {
        const deleteAccess = AuditLogs.access?.delete as Function
        expect(deleteAccess({ req: { user: null } })).toBe(false)
      })

      it('should allow delete only to admin users', () => {
        const deleteAccess = AuditLogs.access?.delete as Function
        expect(deleteAccess({ req: { user: { role: 'admin' } } })).toBe(true)
      })

      it('should deny delete to assessor users', () => {
        const deleteAccess = AuditLogs.access?.delete as Function
        expect(deleteAccess({ req: { user: { role: 'assessor' } } })).toBe(false)
      })

      it('should deny delete to auditor users', () => {
        const deleteAccess = AuditLogs.access?.delete as Function
        expect(deleteAccess({ req: { user: { role: 'auditor' } } })).toBe(false)
      })
    })
  })

  describe('Hooks', () => {
    it('should have beforeChange hooks', () => {
      expect(AuditLogs.hooks?.beforeChange).toBeDefined()
      expect(AuditLogs.hooks?.beforeChange).toHaveLength(1)
    })

    it('should set timestamp on create if not provided', () => {
      const hook = AuditLogs.hooks?.beforeChange?.[0]
      expect(hook).toBeDefined()

      if (hook) {
        const data = { action: 'status_changed' }
        const before = new Date().toISOString()
        const result = hook({
          data,
          operation: 'create',
          req: {} as never,
          originalDoc: undefined,
          collection: {} as never,
          context: {} as never,
        })
        const after = new Date().toISOString()

        expect(result.timestamp).toBeDefined()
        expect(result.timestamp >= before).toBe(true)
        expect(result.timestamp <= after).toBe(true)
      }
    })

    it('should not overwrite existing timestamp', () => {
      const hook = AuditLogs.hooks?.beforeChange?.[0]
      expect(hook).toBeDefined()

      if (hook) {
        const existingTimestamp = '2024-01-15T10:30:00.000Z'
        const data = { action: 'status_changed', timestamp: existingTimestamp }
        const result = hook({
          data,
          operation: 'create',
          req: {} as never,
          originalDoc: undefined,
          collection: {} as never,
          context: {} as never,
        })

        expect(result.timestamp).toBe(existingTimestamp)
      }
    })

    it('should not modify timestamp on update', () => {
      const hook = AuditLogs.hooks?.beforeChange?.[0]
      expect(hook).toBeDefined()

      if (hook) {
        const data = { action: 'status_changed' }
        const result = hook({
          data,
          operation: 'update',
          req: {} as never,
          originalDoc: undefined,
          collection: {} as never,
          context: {} as never,
        })

        expect(result.timestamp).toBeUndefined()
      }
    })
  })

  describe('Field Count', () => {
    it('should have exactly 6 fields', () => {
      expect(AuditLogs.fields.length).toBe(6)
    })

    it('should have all expected fields', () => {
      const fieldNames = AuditLogs.fields
        .filter((f) => 'name' in f)
        .map((f) => (f as any).name)

      expect(fieldNames).toContain('action')
      expect(fieldNames).toContain('user')
      expect(fieldNames).toContain('application')
      expect(fieldNames).toContain('listing')
      expect(fieldNames).toContain('timestamp')
      expect(fieldNames).toContain('metadata')
    })
  })
})
