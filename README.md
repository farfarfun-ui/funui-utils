# @farfarfun-ui/utils

Modular TypeScript utility library and Vue 3 composables for `farfarfun-ui`.

## Modules

- `src/types.ts` — Shared utility & composable TypeScript interfaces
- `src/string.ts` — Space trimming, case conversion, substring & masking helpers
- `src/is.ts` — Type guards, format validators & environment flags
- `src/math-date.ts` — Currency, arithmetic precision, bytes & date/time helpers
- `src/object-array-tree.ts` — Deep clone/equal, `cleanObject`, array & tree transforms
- `src/browser.ts` — DOM class, color, geo coordinate, download, FormData, storage, SVG & UUID utilities
- `src/hooks.ts` — Vue 3 composables (`useDark`, `useECharts`, `useResizeObserver`, `useDraggable`, `useScrollTo`, `useWatermark`, `useLoader`, `useAttrs`, `useCopyToClipboard`, `useGlobal`, `withInstall`)

## Scripts

```bash
pnpm run build      # tsup ESM + CJS + d.ts
pnpm run typecheck  # tsc --noEmit
pnpm run test       # vitest run
```

## License

MIT (preserving upstream MIT notice in [LICENSE](./LICENSE)).
