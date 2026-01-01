/**
 * Vitest Test Setup
 *
 * Global test configuration and utilities for Payload CMS testing
 */

import { vi } from 'vitest'

// Mock Payload for unit tests
vi.mock('payload', () => ({
  getPayload: vi.fn(),
}))

// Global test timeout
vi.setConfig({
  testTimeout: 10000,
})
