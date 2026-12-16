import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { resendAdapter } from '@payloadcms/email-resend'
import { uk } from '@payloadcms/translations/languages/uk'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { Brands } from './collections/Brands'
import { Products } from './collections/Products'
import { Orders } from './collections/Orders'
import { CustomNav } from './components/admin/CustomNav'
import { AdminLogoutButton } from './components/admin/LogoutButton'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    components: {
      Nav: CustomNav as any,
      logout: {
        Button: AdminLogoutButton as any,
      },
    },
  },
  collections: [Users, Media, Categories, Brands, Products, Orders],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  sharp,
  email: resendAdapter({
    defaultFromAddress: process.env.EMAIL_FROM || 'noreply@atsp.com.ua',
    defaultFromName: 'AutoParts Shop',
    apiKey: process.env.RESEND_API_KEY || '',
  }),
  i18n: {
    supportedLanguages: { uk },
    fallbackLanguage: 'uk',
  },
  plugins: [
    vercelBlobStorage({
      collections: {
        media: true,
      },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
    }),
  ],
  cors: [
    'https://atsp.com.ua',
    'https://www.atsp.com.ua',
    'https://autoparts-shop-five.vercel.app',
    'http://localhost:3000',
  ],
  csrf: [
    'https://atsp.com.ua',
    'https://www.atsp.com.ua',
    'https://autoparts-shop-five.vercel.app',
    'http://localhost:3000',
  ],
})
