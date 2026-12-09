// Lets Node run the project's TypeScript tests without a build step or extra packages:
// "@/x" means src/x, and imports without an extension find the .ts file.
import { existsSync } from "node:fs";
import { register } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

if (!globalThis.__t2bHook) {
  globalThis.__t2bHook = true;
  register(import.meta.url);
}

const src = new URL("../src/", import.meta.url);

export async function resolve(specifier, context, next) {
  let spec = specifier.startsWith("@/") ? new URL(specifier.slice(2), src).href : specifier;
  if ((spec.startsWith(".") || spec.startsWith("file:")) && !/\.[cm]?[jt]sx?$/.test(spec)) {
    const base = new URL(spec, context.parentURL);
    for (const ext of [".ts", ".tsx", "/index.ts"]) {
      const file = fileURLToPath(base) + ext;
      if (existsSync(file)) return next(pathToFileURL(file).href, context);
    }
  }
  return next(spec, context);
}

// the project's .ts files are ES modules
export async function load(url, context, next) {
  if (url.startsWith("file:") && url.endsWith(".ts")) return next(url, { ...context, format: "module-typescript" });
  return next(url, context);
}
