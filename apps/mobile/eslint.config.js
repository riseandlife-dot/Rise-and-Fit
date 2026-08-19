const path = require("node:path");
const { FlatCompat } = require("@eslint/eslintrc");

const compat = new FlatCompat({ baseDirectory: path.resolve() });

module.exports = [...compat.extends("expo"), { ignores: ["dist/*", "eslint.config.js"] }];
