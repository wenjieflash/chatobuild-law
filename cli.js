#!/usr/bin/env node
/**
 * chatobuild-law CLI — read-only contracts for other blocks.
 *
 *   node cli.js law-identity [--root <law-root>]
 *
 * Outputs machine-readable JSON; it does not judge or approve anything.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { lawIdentity } from "./scripts/lib/law-version.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const command = args[0] ?? "law-identity";
const valueOf = (name) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
};

if (command !== "law-identity") {
  console.error("usage: node cli.js law-identity [--root <law-root>]");
  process.exit(2);
}
const root = path.resolve(valueOf("--root") ?? HERE);
const identity = lawIdentity(root);
console.log(JSON.stringify({ schemaVersion: 1, kind: "LawIdentity", ...identity }, null, 2));
