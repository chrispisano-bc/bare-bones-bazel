# Replicating the Bazel/hermetic tsc failure (no Bazel)

This repo reproduces the same TypeScript build failure you get under Bazel when using `@google-cloud/storage` / `google-auth-library` with `skipLibCheck: false` in a hermetic environment.

## Cause

- **Dependency chain:** `google-auth-library` (and/or `@google-cloud/storage` → gaxios) → type declarations that reference the module `undici-types`.
- **Bug:** That chain does not correctly declare `undici-types` as a dependency/peer, so it is not installed in a minimal/hermetic install.
- **When it fails:** With `skipLibCheck: false`, `tsc` type-checks library `.d.ts` files. Resolving `undici-types` then fails with **TS2307: Cannot find module 'undici-types'**.

## How to reproduce

Normal install resolves `undici-types` (e.g. via `@types/node`), so `pnpm run build` succeeds. To simulate a hermetic environment where `undici-types` is missing:

```bash
pnpm install
pnpm run reproduce
```

`reproduce` temporarily hides `node_modules/undici-types`, runs `pnpm run build`, then restores it. **Expected:** `tsc` exits with something like:

```
error TS2307: Cannot find module 'undici-types' or its corresponding type declarations.
```

Path may be under `node_modules/gaxios/...` or in the `google-auth-library` / gaxios type chain.

If you add `undici-types` as a direct dependency, `pnpm run build` (and the reproduce scenario) succeeds, which confirms the script is accurately reproducing the issue: the failure is due solely to the missing `undici-types` module.

## What this mimics

- **Bazel:** `TsProject` runs `tsc -p ...` with `skipLibCheck: false`.
- **Hermetic install:** Only declared dependencies are present; `undici-types` is missing.
- **Result:** Same TS2307 on `undici-types` without running Bazel.

## Fix (for reference)

Upstream: the package that references `undici-types` (e.g. gaxios / google-auth-library) should declare it as an optional/peer or direct dependency. Local workarounds: set `skipLibCheck: true` or add `undici-types` so the module is available.
