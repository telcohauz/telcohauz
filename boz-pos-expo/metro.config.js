const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const sharedPackages = path.resolve(__dirname, "../packages");
config.watchFolders = [...new Set([...(config.watchFolders ?? []), sharedPackages])];

module.exports = config;
