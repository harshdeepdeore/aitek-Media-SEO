// Lets Node run the project's TypeScript directly (tests and one-off scripts).
import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url);

const isFile = (url) => existsSync(fileURLToPath(url)) && statSync(fileURLToPath(url)).isFile();

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    const local = specifier.startsWith("@/")
      ? new URL(specifier.slice(2), root)
      : specifier.startsWith(".") && context.parentURL?.endsWith(".ts")
        ? new URL(specifier, context.parentURL)
        : null;
    if (local) {
      for (const candidate of [local.href, `${local.href}.ts`, `${local.href}.tsx`, `${local.href}/index.ts`]) {
        if (isFile(new URL(candidate))) return { url: pathToFileURL(fileURLToPath(candidate)).href, shortCircuit: true };
      }
    }
    return next(specifier, context);
  },
});
