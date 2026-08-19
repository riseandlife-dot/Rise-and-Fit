const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// pnpm hoists dependencies into the workspace root's node_modules, so Metro
// needs to watch the whole monorepo and look there too. As of Expo SDK 57,
// symlink resolution is handled automatically — only watchFolders/
// nodeModulesPaths need to be set by hand (expo-doctor flags the older
// disableHierarchicalLookup/unstable_enableSymlinks overrides as unnecessary
// now, so they've been removed).
config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

module.exports = config;
