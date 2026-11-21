#!/usr/bin/env node
/**
 * Wrapper around the Expo CLI.
 *
 * Workaround for Expo CLI bug:
 *   "TypeError: Body is unusable: Body has already been read"
 *
 * The CLI's on-disk HTTP cache (FileSystemResponseCache/wrapFetchWithCache)
 * consumes the fetch response body while writing it to disk and, if writing
 * fails (e.g. the cache file is momentarily locked on Windows), returns the
 * already-consumed response. The caller then calls `response.json()`, which
 * throws.
 *
 * Disabling the response cache avoids that path entirely. It has no impact on
 * the dev server or your app, only on a 60-second CLI metadata cache.
 *
 * Usage is identical to the `expo` binary, e.g. `node scripts/start.js start --android`.
 */
process.env.EXPO_NO_CACHE = '1';

// Delegate to the real Expo CLI bundled with the `expo` package. Requiring the
// bin keeps Node module resolution working (pnpm/yarn/npm layouts).
require('expo/bin/cli');
