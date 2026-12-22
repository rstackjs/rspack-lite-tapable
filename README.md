# @rspack/lite-tapable

<p>
  <a href="https://www.npmjs.com/package/@rspack/lite-tapable?activeTab=readme"><img src="https://img.shields.io/npm/v/@rspack/lite-tapable?style=flat-square&colorA=564341&colorB=EDED91" alt="npm version" /></a>
  <a href="https://npmcharts.com/compare/@rspack/lite-tapable?minimal=true"><img src="https://img.shields.io/npm/dm/@rspack/lite-tapable.svg?style=flat-square&colorA=564341&colorB=EDED91" alt="downloads" /></a>
  <a href="https://github.com/web-infra-dev/rspack/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square&colorA=564341&colorB=EDED91" alt="license" /></a>
</p>

Lite weight tapable for Rspack.

## Documentation

See [webpack/tapable](https://github.com/webpack/tapable) for usages.

### Registration version

`getRegistrationVersion()` returns a number shared by all hooks in the same copy of this module. It changes when a hook adds a tap or interceptor, or when `HookMap.for()` creates an entry.

Each consumer can save the version before scanning hooks and compare it for equality on subsequent checks. Scan again if the version changes or the hook instances change.

```js
import { getRegistrationVersion, SyncHook } from '@rspack/lite-tapable';

const hooks = [new SyncHook([]), new SyncHook([])];
let lastVersion;
let activeHooks;

function getActiveHooks() {
  const version = getRegistrationVersion();
  if (version !== lastVersion) {
    activeHooks = hooks.filter((hook) => hook.isUsed());
    lastVersion = version;
  }
  return activeHooks;
}

const initial = getActiveHooks(); // Scans both hooks and returns [].
console.log(getActiveHooks() === initial); // true, reuses the cached array

hooks[0].tap('MyPlugin', () => {});
console.log(getActiveHooks().length); // 1, rescans after registration
```

Direct mutations of `taps`, `interceptors`, or the underlying map bypass the version. Consumers that rely on these mutations must invalidate their own caches.

## License

`@rspack/lite-tapable` is [MIT licensed](https://github.com/web-infra-dev/rspack/blob/main/LICENSE).
