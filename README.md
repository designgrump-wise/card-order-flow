# Wise card order flow

This repo runs the personal card-order prototype inside [Base Surfaces Mobile](https://github.com/transferwise/base-surfaces/tree/6f69bf639d825713b8ada90d6599bd70b8ff4a22/base-surfaces-mobile/mobile). It uses Mobile’s Home, Cards, device frame, navigation, card picker, sheets and theme. The form controls and buttons come from the Neptune packages installed by Base Surfaces.

Orders, replacements, addresses, limits and Apple Wallet additions are fictional. They live in the current page session. Reloading resets them. No payment or card order is submitted, and the preview never connects to Apple Wallet.

## Run the preview

Use Node.js 24 or 26 with npm, Git, read access to `transferwise/base-surfaces` and access to Wise Artifactory. From the root of this repo run

```sh
npm start
```

The first start fetches the pinned template and installs its locked Web and Mobile dependencies. Subsequent starts reuse the local cache. If you have a local Base Surfaces clone containing the pinned commit, you can run `BASE_SURFACES_DIR=/path/to/base-surfaces npm start`. This reads Git objects from that clone and leaves its working files alone.

Open [First card](http://127.0.0.1:3010/home) or [Existing cards](http://127.0.0.1:3010/cards?profile=existing). The two buttons beside the desktop frame restart those scenarios. Use the personal profile. The business profile retains the standard Base Surfaces flow. Set `PORT` to choose a different port.

## Try the flow

- From Home choose **Add card**. Swipe or tap a physical design. Change **Spending from** in the header. Continue to edit the name, address or delivery method. Review the price and use **Edit card** to revisit the design.
- Choose **I don’t want a physical card** to set up a digital card. Select a colour, enter a name and try a monthly limit. A limit must be positive with up to two decimal places.
- With existing cards, use **Get new card** on Home or the **Card +** pill on Cards. Choose **Replace physical card** and pick an account. A replacement keeps the selected card’s account.
- Each order ends with a confirmation. **Back to home** keeps the new card. **Add to Apple Wallet** opens a preview for that card. Close it to return to the confirmation or choose **Add card** to see the simulated Wallet status on Cards.
- On Cards, check the new card, details, activation, freeze and spending limits. Changes to the selected card stay in the session.

## Development

`npm test` runs the order model and integration checks without installing the app. `npm run build` runs Mobile’s TypeScript check and Vite build. Use `npm run preview` to serve the resulting `dist/` over HTTP. The old single-file HTML export has been retired.

Edit the feature in `src/`. The dev server watches these files. Restart after changing `scripts/mobile.patch`. The generated checkout under `.base-surfaces/` is disposable. See [SOURCES.md](SOURCES.md) for the integration points and how to update the pin.
