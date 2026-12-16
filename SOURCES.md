# Sources and adaptations

This private prototype uses [Base Surfaces Mobile at 6f69bf63](https://github.com/transferwise/base-surfaces/tree/6f69bf639d825713b8ada90d6599bd70b8ff4a22/base-surfaces-mobile/mobile). The original repository stays unchanged.

## Mobile shell

`src/base/mobile.js` combines the following Mobile modules, transpiled from TypeScript and JSX to one ES module. The React runtime comes from the local distribution. The sheet portal mounts in the device frame. English labels, the icon button and glyphs come from `src/ui.js`. Cards receive their thumbnail URLs from the calling component.

- `src/interactions/ownDrag.ts`
- `src/interactions/pressCancel.ts`
- `src/interactions/fireOnRelease.ts`
- `src/lib/glassSpring.ts`
- `src/hooks/useLiquidGlass.ts`
- `src/hooks/useInlineTitle.ts`
- `src/hooks/useRootFlag.ts`
- `src/hooks/useSheetDrag.ts`
- `src/components/success/SuccessWaiting.ts`
- `src/components/StepStack.tsx`
- `src/components/GlassButtons.tsx`
- `src/components/FlowHeader.tsx`
- `src/components/FooterBar.tsx`
- `src/components/SheetClose.tsx`
- `src/components/BottomSheet.tsx`
- `src/components/CardThumbnail.tsx`

The CSS in `src/base/mobile.css` comes from these files.

- `src/components/LiquidGlassButton.css`
- `src/components/FlowHeader.css`
- `src/components/IOSTopBar.css`
- `src/components/FooterBar.css`
- `src/components/StepStack.css`
- `src/components/BottomSheet.css`
- `src/components/CardThumbnail.css`
- `src/components/MultiCurrencyAccountCard.css`
- `src/interactions/pressable.css`
- `src/interactions/pressCancel.css`

The project supplies its own Home and Cards variants, order steps, fields, list rows, buttons, menu, datasets and token values. It runs independently of the Base Surfaces launcher, account registry and the Neptune npm packages.

## Artwork and libraries

- Files in `src/assets` use WebP copies of the Mobile public artwork. The physical and medium cards come from `wise-card-physical.png` and `wise-card-medium-*.png`. Digital designs come from `wise-card-personal-digital-*.png` and `wise-card-biz-digital-yellow.png`. The scheme overlay comes from `card-visa-white.png`. The preview reuses these textures for the alternate physical colours and Explore.
- React and ReactDOM 18.3.1 production distributions are from [WordPress 6.7](https://github.com/WordPress/WordPress/tree/6.7/wp-includes/js/dist/vendor), under the React MIT licence.
- Inter regular and bold are Latin subsets under the SIL Open Font License. Lucide provides the bundled icon set. Licences are included in `src/vendor`.

