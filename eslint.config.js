const expoConfig = require("eslint-config-expo/flat");

module.exports = [
  ...expoConfig,
  { ignores: [".expo/**", ".expo-export/**", "node_modules/**"] },
];
