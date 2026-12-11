# Changelog

Notable changes to `toasterhea` are listed newest first. Dates are npm publication dates (UTC).

## [Unreleased]

## [2.0.3] - 2026-12-11

### Fixed

-   Added explicit package exports so `import` selects the ESM build and `require` selects the CommonJS build. TypeScript now resolves `index.d.mts` for ESM and `index.d.cts` for CommonJS.
-   Fixed `TS2536` in the generated declarations with `skipLibCheck` disabled, preserving how `create().pop()` infers props and resolved values.

### Changed

-   Import from `toasterhea` rather than `toasterhea/dist/*`: the export map no longer exposes internal build files. `toasterhea/package.json` remains accessible.
-   Updated development dependencies to address npm audit findings and added runtime and compile-time tests for toast behavior, deferrals, and prop inference.

## [2.0.2] - 2025-04-18

### Changed

-   Added the public GitHub repository, issue tracker, and homepage to the npm package metadata. No runtime API changes.

## [2.0.1] - 2025-04-14

### Changed

-   Replaced `toastify(Component, instance)` with `instance.create(Component)`. The returned `pop()` and `discard()` methods are unchanged.
-   Renamed `isToastCancelled(error)` to `isCancelledByHost(error)`. The `ToastCancelled` error class is unchanged.
-   Made the toaster's internal `set` and `dispose` methods private and updated the README examples to use the new API.

## [2.0.0] - 2025-04-14

### Breaking changes

-   Replaced `toaster(Component, containerId)` with `toaster()` for creating an instance and `toastify(Component, instance)` for wrapping a component. Render `instance.Container` instead of importing a standalone `Container` or `InlineContainer`. The instance container renders in a portal by default; pass `inline` to render in place.
-   Renamed injected `onResolve` and `onReject` props to `resolve` and `reject`. `pop()` infers its promise result from `resolve` and accepts only the component's own props, requiring them only when necessary.
-   Replaced `useDiscardableEffect` with `useDisposeEffect`. Call the supplied finish callback when asynchronous cleanup or an exit animation completes.
-   Removed the exported `Reason` symbols. Host cancellation now rejects with `ToastCancelled`, which this release exposed through the `isToastCancelled()` type guard. Re-popping an active toast updates it without surfacing an update rejection to callers.
-   Simplified `Deferral<T, R>` to `Deferral<T>`, with an `unknown` rejection reason and a read-only `settled` flag.

### Added

-   Added per-instance `hasActive(component?)` and `on('update', listener)` / `off('update', listener)` for monitoring active toasts and subscribing to updates.

### Changed

-   Removed the `lodash` peer dependency and the upper version bounds for `react` and `react-dom`. Both React peers still require at least `16.8`, and `eventemitter3` still requires at least `4`.

## [1.0.5] - 2025-03-05

### Fixed

-   Moved published builds into `dist/` and set `main`, `module`, and `types` to the corresponding CommonJS, ESM, and declaration files. Replaced the previous root-level export map with these entry fields and restricted package contents to the built output and documentation.

## [1.0.4] - 2023-04-25

### Added

-   Exported `defer()` and its `Deferral` type for creating promises with externally callable `resolve` and `reject` functions.

## [1.0.3] - 2023-03-30

### Changed

-   Documented inline versus portal rendering, the behavior of multiple containers sharing an ID, and how `pop()` can update an already mounted toast.

## [1.0.2] - 2023-03-30

### Added

-   Added `InlineContainer` to render toasts in place. Multiple containers can subscribe to the same toaster ID.

### Fixed

-   Made the portal `Container` safe to render without a browser `document`; it returns `null` in that environment.

## [1.0.1] - 2023-03-30

### Fixed

-   Prevented `useDiscardableEffect` from invoking its discard callback after the effect has been cleaned up.
-   Corrected the package's TypeScript declaration path to `./index.d.ts`.

## [1.0.0] - 2023-03-30

### Changed

-   First stable release of the 1.x API, with no runtime changes from `1.0.0-beta.1`.
-   Expanded the documentation with toast, alert, and modal examples and explanations of the update, unmount, and host cancellation reasons.

## [1.0.0-beta.1] - 2023-03-30

### Added

-   Added a README covering installation and the initial `Container`, `toaster()`, `useDiscardableEffect`, and `Reason` APIs.

## [1.0.0-beta.0] - 2023-03-30

### Added

-   First public beta. Wrapped React components in a promise-driven `pop()` / `discard()` interface, rendered them through a portal `Container`, and supported deferred removal through `useDiscardableEffect`.
-   Published ESM and CommonJS bundles with TypeScript declarations.

## Other historical prereleases

npm publication metadata also records `1.0.0-test.0` and `1.0.0-test.1` (2023-03-30) and `1.0.4-beta.0` (2023-04-03). These versions are no longer listed as installable, and their changes could not be verified from the repository history.

[Unreleased]: https://github.com/mondoreale/toasterhea/compare/v2.0.3...HEAD
[2.0.3]: https://github.com/mondoreale/toasterhea/compare/v2.0.2...v2.0.3
[2.0.2]: https://github.com/mondoreale/toasterhea/compare/v2.0.1...v2.0.2
[2.0.1]: https://github.com/mondoreale/toasterhea/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/mondoreale/toasterhea/compare/47cf4dadae627a81522df7d811db5e17eec26878...v2.0.0
[1.0.5]: https://github.com/mondoreale/toasterhea/compare/v1.0.4...47cf4dadae627a81522df7d811db5e17eec26878
[1.0.4]: https://github.com/mondoreale/toasterhea/compare/v1.0.3...v1.0.4
[1.0.3]: https://github.com/mondoreale/toasterhea/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/mondoreale/toasterhea/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/mondoreale/toasterhea/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/mondoreale/toasterhea/compare/v1.0.0-beta.1...v1.0.0
[1.0.0-beta.1]: https://github.com/mondoreale/toasterhea/compare/v1.0.0-beta.0...v1.0.0-beta.1
[1.0.0-beta.0]: https://github.com/mondoreale/toasterhea/tree/v1.0.0-beta.0
