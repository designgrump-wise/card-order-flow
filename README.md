# Wise card order flow

An interactive prototype of the [consumer mobile screens](https://www.figma.com/design/OpAXYmR1tYUPP9mWqVg2hp/Business-Card-Management--26?node-id=441-39296). Uses selected [Base Surfaces Mobile components](SOURCES.md) and fictional account data. All changes stay in memory. No payments or card orders leave the page.

## Run locally

Use Node.js 18.17 or newer. The runtime and mobile components are included in the checkout. No package downloads are needed.

```sh
npm start
```

Open [First card](http://127.0.0.1:3010/) or [Existing cards](http://127.0.0.1:3010/?profile=existing). To use another port, set `PORT`. Refresh after editing a source file.

## Try the prototype

- On Home, select **Add card**. Swipe or tap a side card, choose a spending account, then edit the cardholder, address or delivery method. **Edit card** keeps your entries when you go back from review.
- Select **I don’t want a physical card** for digital setup. With existing cards, use **Get new card** on Cards or **+** on Home. Pick a colour and try a name, an optional monthly limit and a spending source.
- With existing cards, choose **Replace physical card**. Select the current or joint account. The replacement keeps that account.
- After completion, open **Card details**. Switch scenarios with the desktop controls or tap **DD** on Home. Refreshing resets the demo.

## Verify and build

```sh
npm test
npm run build
```

Open `dist/index.html` directly in a current browser, or serve the contents of `dist/` as a static site. The build embeds scripts, fonts and artwork. Import maps must be supported. There are no external requests or API keys.

## Design decisions

All physical designs cost £4. Express delivery adds £4.99 and the optional standard delivery is free. Prices stay in GBP, and review shows the selected design. The two alternate design names, free delivery, editing sheets and simulated return to Cards fill gaps in the linked screens. Unrelated destinations are placeholders.

The mobile components are a pinned subset of Base Surfaces. Card art, iconography and the Explore promotion differ in places from Figma. See [sources and adaptations](SOURCES.md).

