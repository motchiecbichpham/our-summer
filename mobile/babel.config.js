module.exports = function (api) {
  api.cache(true)
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // `@shared/*` is client/src, the same alias as tsconfig.json and jest.config.js; see src/shared/index.ts.
      ['module-resolver', { alias: { '@shared': '../client/src' }, extensions: ['.ts', '.tsx', '.js'] }],
    ],
  }
}
