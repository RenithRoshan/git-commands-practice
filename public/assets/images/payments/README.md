# Payment brand logos

Drop a brand's logo here and the Cashfree checkout picks it up automatically. Nothing else
needs changing.

## Naming

`<logo>.png`, lowercased, where `logo` is the value in the `BANKS` / `WALLETS` tables in
`src/app/(routes)/booking/payment/[billId]/CashfreeMethodsCheckout.tsx`.

Match `logo`, not `code`. They are deliberately different: `code` is Cashfree's own identifier
for the bank or wallet (`HDFCR`, `amazon`) and is not ours to change, while `logo` names the
file. Keeping them apart is what lets a bank code be corrected without renaming an asset, and
keeps these filenames readable.

| File | Shows on |
| --- | --- |
| `aus`, `axis`, `bob`, `boi`, `bom`, `csb`, `canara`, `cbi`, `dcb`, `deutsche`, `dhanlakshmi`, `equitas`, `idbi`, `indian`, `iob`, `indusind`, `karnatka`, `karur`, `psb`, `pnb`, `rbl`, `saraswat`, `sib`, `tmb`, `uco`, `union`, `yes` (all `.png`) | Net Banking |
| `phonepe.png`, `mobikwik.png`, `ola.png`, `airtel.png` | Wallet |

`psb.png` and `tmb.png` (Punjab & Sind, Tamilnad Mercantile) are not on Cashfree's icon CDN, so
those two banks show the monogram until a logo is added from the bank's own brand kit. The
other files are no longer referenced (`sbi`, `hdfc`, `icici`, `kotak`, `idfc`, `paytm`,
`amazonpay`, `freecharge`) but are kept for if those methods are enabled later.

## What happens without a file

The option renders a tinted monogram instead — `SBI` in its blue, `Pe` in PhonePe's purple, and
so on. That is a working state, not a broken one: a missing or misnamed file costs the logo, not
the payment method. The swap is driven by the image's `onError`, so a 404 is handled silently.

## Format

128×128 PNG, square-ish, drawn to the edges — the mark renders at 28×28 with `object-contain`,
so generous internal padding makes it look smaller than the monograms beside it. 128px is ~4.5×
the rendered size, which covers any display density we will meet.

PNG rather than SVG is deliberate, and worth not "fixing" back. Most of the marks in Cashfree's
icon set are a base64 PNG inside an SVG wrapper: ICICI is 347KB as their SVG against 2.7KB as a
128px PNG, and the whole set is 70KB rather than 1.3MB. At 28px the vector bought nothing. A
genuinely vector logo can still be added — change the extension in `logoPath()` or add a
per-brand override.

## A note on sourcing

These are trademarks, and the current files come from Cashfree's own payment-icon CDN — the
same marks their checkout renders, which is what makes them the right ones to sit beside it:

```
https://cashfreelogo.cashfree.com/assets_images/pg/{nb|wallet|card|upi}/{32|64|128|svg}/{name}.{png|svg}
```

The CDN's name is not always ours. `pnb` and `bob` are served as `pnbr` and `bobr`, and Amazon
Pay as `amazon` — which is exactly why `logo` is a separate field from `code`. Cashfree's alias
table lives in `https://sdk.cashfree.com/js/assets/image-library.js` if a new brand needs
looking up.

If your brand-compliance bar is stricter, use the marks the bank or wallet publishes in its own
brand or partner kit instead and follow whatever that kit says about clear space and
recolouring. Either way, do not trace an approximation — a wrong logo on a payment screen is
worse than no logo.
