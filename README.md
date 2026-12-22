# @rspack/lite-tapable

<p>
  <a href="https://www.npmjs.com/package/@rspack/lite-tapable?activeTab=readme"><img src="https://img.shields.io/npm/v/@rspack/lite-tapable?style=flat-square&colorA=564341&colorB=EDED91" alt="npm version" /></a>
  <a href="https://npmcharts.com/compare/@rspack/lite-tapable?minimal=true"><img src="https://img.shields.io/npm/dm/@rspack/lite-tapable.svg?style=flat-square&colorA=564341&colorB=EDED91" alt="downloads" /></a>
  <a href="https://github.com/web-infra-dev/rspack/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square&colorA=564341&colorB=EDED91" alt="license" /></a>
</p>

Lite weight tapable for Rspack.

## Documentation

See [webpack/tapable](https://github.com/webpack/tapable) for usages.

### Caching hook usage

Consumers that repeatedly check the same hooks can use `getRegistrationVersion()` and `canTrackUsage(hook)` to cache `isUsed()` results.

- Keep a separate version snapshot for each consumer. Read the version before scanning the hooks. Scan again whenever the version changes or the hook instances change.
- While the version is unchanged, recheck only the hooks and hook maps for which `canTrackUsage` returned `false` during the last scan.
- Accessing or assigning `hook.taps` or `hook.interceptors` makes the hook require rechecking. A caller can keep a reference and modify the array later without changing the version.

The version is local to each loaded copy of this module. Treat it as an opaque value and compare it for equality.

## License

`@rspack/lite-tapable` is [MIT licensed](https://github.com/web-infra-dev/rspack/blob/main/LICENSE).
