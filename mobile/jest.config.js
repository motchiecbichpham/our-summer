/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  // `@shared/*` is client/src, the same alias as tsconfig.json, babel.config.js and metro.config.js.
  moduleNameMapper: { '^@shared/(.*)$': '<rootDir>/../client/src/$1' },
  // Shared client files get Babel helpers (`@babel/runtime/...`) that only this project's node_modules has.
  moduleDirectories: ['node_modules', '<rootDir>/node_modules'],
}
