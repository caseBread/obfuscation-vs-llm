// Example: drop the plugin into a Next.js app (App Router or Pages).
// Next builds with webpack, so use the webpack adapter. Target CLIENT code
// only — server/RSC code is not in the shipped bundle, so obfuscating it buys
// nothing against the static-analysis threat model.
//
// Published form:  const obfuscate = require("obfuscate-vm/webpack");

const { webpack: obfuscate } = require("../src/plugin.js");

/** @type {import('next').NextConfig} */
module.exports = {
  webpack(config, { isServer }) {
    if (!isServer) {
      config.plugins.push(
        obfuscate({
          level: "E",
          include: ["src/game/**", "app/**/logic/**"],
          // targets via /* @obfuscate:vm */ and /* @obfuscate:data */ annotations
        }),
      );
    }
    return config;
  },
};
