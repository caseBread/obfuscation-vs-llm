// Example: drop the plugin into a Vite (React, Vue, Svelte, …) app.
// The user only sets `level` and `include`; targets come from `@obfuscate:*`
// annotations in the source (or explicit vmFns/dataExports).

import { defineConfig } from "vite";
// Published form:  import obfuscate from "obfuscate-vm/vite";
import { vite as obfuscate } from "../src/plugin.js";

export default defineConfig({
  plugins: [
    obfuscate({
      level: "E", // A | D | E  — E = logic VM + data virtualization
      include: ["src/game/**", "src/engine/**"], // your client logic only
      // vmFns / dataExports optional; annotations below are enough:
      //   /*! @obfuscate:vm-private */ export function discount(...) { ... }
      //   /* @obfuscate:vm */   export function solve(...) { ... }
      //   /* @obfuscate:data */ export const CATALOG = [ ... ];
    }),
  ],
});
