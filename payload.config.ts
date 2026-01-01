import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

// Collections
import Applications from './src/collections/Applications'
import AuditLogs from './src/collections/AuditLogs'
import BusinessListings from './src/collections/BusinessListings'
import Evidence from './src/collections/Evidence'
import Users from './src/collections/Users'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * Payload CMS Configuration
 *
 * Hindu Compliance Certification System
 *
 * This configuration sets up:
 * - PostgreSQL database adapter
 * - Applications collection for certification workflow
 * - BusinessListings collection for public directory
 * - Evidence collection for secure document uploads
 * - Lexical rich text editor
 */
export default buildConfig({
  // Admin panel configuration
  admin: {
    user: 'users',
    meta: {
      titleSuffix: '- Hindu Compliance System',
    },
  },

  // Collections
  collections: [
    Applications,
    AuditLogs,
    BusinessListings,
    Evidence,
    Users,
  ],

  // Database configuration - PostgreSQL
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),

  // Rich text editor
  editor: lexicalEditor({}),

  // Secret for authentication
  secret: process.env.PAYLOAD_SECRET || 'dev-secret-change-in-production',

  // TypeScript configuration
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  // GraphQL configuration
  graphQL: {
    schemaOutputFile: path.resolve(dirname, 'generated-schema.graphql'),
  },
})
