# Selfies menu

A website only (React + Vite), with no server. Customers "take a selfie" of each burger, the photos collect in the order, and the order opens in WhatsApp as text.

Needs Node 22 or newer.

```bash
npm install
npm run dev      # website on http://localhost:5173 (on a phone: the "Network" address it prints)
npm test         # prices, the WhatsApp message, saved orders
npm run build    # the finished website in client/dist, ready for Netlify
npm run preview  # open that finished website on http://localhost:4173
```

## Change the menu

Everything is in `client/src/menu.js`: names, prices in US cents (`650` = $6.50), sizes, combo and extra sauce prices, and the restaurant's WhatsApp number. Change it, then build and publish again.

`whatsapp` is the real restaurant number: every order sent while testing reaches the restaurant. To test, stop before pressing Send in WhatsApp.

`place` is the restaurant's location for the footer: `address` as customers should read it, and `maps`, the "Share" link from Google Maps. While `maps` is empty, the footer hides the location line.

## Publish on Netlify

Base directory `client`, build command `npm run build`, publish directory `client/dist`. Netlify gives the share preview its full address by itself (its `URL` variable). To use your own domain, or anywhere else, set `VITE_SITE_URL` to the full https address, for example `https://selfies.example.com`. The build stops if the address is not https, and without one the preview has no image.
