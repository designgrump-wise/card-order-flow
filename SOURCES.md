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
| Business roles | The Mobile User type menu uses the prototype tools’ PanelSegmented and PanelRadioList controls. The frame passes the selected role and holder to the phone. |
| Team handoff | Home and Cards use Mobile TaskCard with an optional action handler, the existing Team cards tab, and the account registry hook. |
| Apple Wallet preview | Mobile BottomSheet and CardThumbnail. Adding a card only changes its status in this session. |

## Ownership

The order reducer, demo accounts, order copy, delivery options, fees and card labels live in this repo. The personal preview keeps three physical designs and five digital colours. Sunrise and Ocean use the yellow and turquoise Mobile card textures as sample designs. Personal physical cards cost £4, express delivery adds £4.99 and standard delivery is free.

The personal card list is a session override for these scenarios. The [business preview](https://www.figma.com/design/SRvhBJdyaqm2tPk2hGsqt5/26-Q4---Single-Purpose-cards?node-id=5082-40183) keeps the original business presets, adds four demo cardholders and treats the manager as Admin. The Admin keeps their existing cards. Each cardholder sees only their pending and completed assignments. Standard and Signature use existing business art as stand-ins. They cost £3 and £7 respectively in this preview.

The role and assignment rules live in `src/business.ts`. The app keeps orders in tab-scoped storage keyed by dataset. This is a prototype simulation with no server-side authorization. The launcher only patches its generated copy of Base Surfaces.

Mobile provides shared tokens, fonts, icons, imagery, safe areas and controls. Feature CSS only arranges components and positions the preview controls.

## Updating the template

1. Change the commit in `scripts/mobile.mjs` and review `scripts/mobile.patch` against the new Mobile source. The launcher checks the patch before applying it to the generated checkout. A mismatched patch stops startup.
2. Check the Home action, Cards action buttons, profile forwarding and card order overlay in the new revision. Keep the local source folder at `base-surfaces-mobile/mobile/src/cardOrder` inside the generated checkout.
3. Run `npm test`, `npm run build` and `npm run preview`. Exercise both profile links, all order types, Back, edits, the selected design after returning from review and the final Cards state. Check small screens and both appearance modes.
