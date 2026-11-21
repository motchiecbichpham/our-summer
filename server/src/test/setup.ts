import 'dotenv/config'

// Integration tests use TEST_DATABASE_URL, never the dev database.
// This runs before any test file imports src/db.ts, so the shared pool connects to the test database.
if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
} else {
  delete process.env.DATABASE_URL
}
