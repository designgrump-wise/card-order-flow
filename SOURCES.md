# Base Surfaces integration

[Base Surfaces Mobile at 6f69bf63](https://github.com/transferwise/base-surfaces/tree/6f69bf639d825713b8ada90d6599bd70b8ff4a22/base-surfaces-mobile/mobile) owns the runtime, styles, components, theme and assets. The launcher installs the upstream lockfiles using the template’s dependency installer. The same checkout supplies shared resources and the Web prototype tools used by Mobile.

| Surface | Implementation |
| --- | --- |
| Device frame, navigation and screen transitions | Mobile DeviceFrame, App, MobileNav, FlowHeader, StepStack and useFlowStepBack |
| Entry and card management | Mobile Home, Section, Cards, CardCarousel, CardActions, ManageCardSection and Neptune buttons |
| Card design | Mobile TiltedCards, CardVisualAsset and CardPromotionPill. DesignDots and DesignSwatches are extracted from the existing card order pages for reuse. |
| Address, card name and limits | Neptune Field, Input, MoneyInput and Button with the Mobile GlassSwitch |
| Choices and edit sheets | Mobile SheetSelect, BottomSheet, OptionRow and CardThumbnail with Neptune ListItem controls |
| Delivery and review | Neptune CardContainer, Mobile KeyValueRow with the Send receipt layout and FooterBar |
| Order confirmation | Mobile StepStack and SuccessScreen, the Wise Art check mark and Neptune buttons. The patch lets SuccessScreen accept the static illustration from Figma alongside its existing 3D option. |
| Apple Wallet preview | Mobile BottomSheet and CardThumbnail. Adding a card only changes its status in this session. |

## Ownership

The order reducer, demo accounts, order copy, delivery options, fees and card labels live in this repo. The preview keeps three physical designs and five digital colours. Sunrise and Ocean use the yellow and turquoise Mobile card textures as sample designs. Physical cards cost £4, express delivery adds £4.99 and standard delivery is free.

The personal card list is a session override for these scenarios. Other Base Surfaces datasets and the business ordering flow keep their own implementations. Mobile provides shared tokens, fonts, icons, imagery, safe areas and controls. Feature CSS only arranges components and positions the preview controls.

## Updating the template

1. Change the commit in `scripts/mobile.mjs` and review `scripts/mobile.patch` against the new Mobile source. The launcher checks the patch before applying it to the generated checkout. A mismatched patch stops startup.
2. Check the Home action, Cards action buttons, profile forwarding and card order overlay in the new revision. Keep the local source folder at `base-surfaces-mobile/mobile/src/cardOrder` inside the generated checkout.
3. Run `npm test`, `npm run build` and `npm run preview`. Exercise both profile links, all order types, Back, edits, the selected design after returning from review and the final Cards state. Check small screens and both appearance modes.
