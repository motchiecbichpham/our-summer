const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)

// `@shared/*` (see babel.config.js and src/shared/index.ts) points at client/src, outside this project. Metro
// watches it, and resolves packages its compiled files need (Babel helpers) from this project's node_modules.
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, '../client/src')]
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules')]

module.exports = config
