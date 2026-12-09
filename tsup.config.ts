import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: {
      index: "src/index.ts",
      alias: "src/alias.ts"
    },
    format: ["esm", "cjs"],
    dts: true,
    clean: true,
    minify: true,
    sourcemap: false,
    outDir: "dist",
    external: ["vue", "echarts"],
    outExtension({ format }) {
      return {
        js: format === "esm" ? ".mjs" : ".cjs"
      };
    }
  }
]);
