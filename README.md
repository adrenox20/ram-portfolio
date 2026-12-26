# RB.TV

[Open the portfolio](https://rb-tv-portfolio.vercel.app/) · [Engineering notes](https://rb-tv-portfolio.vercel.app/#notes)

A retro TV guides visitors through my machine learning projects. Try the channel buttons or use the left and right arrow keys on the home screen.

- [TurboServe](https://github.com/adrenox20/TurboServe) — step through four requests with two decoding slots. Switch between fixed and continuous batching to see when each request starts and releases its cache. This is a scheduling illustration, not a throughput benchmark.
- [OrderDesk](https://github.com/adrenox20/OrderDesk) — replay a synthetic order lookup and inspect saved routing decisions, including a regression. The portfolio runs no model and sends no customer data.

## Run locally

From the repository root, run `python3 -m http.server 8788 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8788/). No build step or API key is required.

## How it works

`scene.js` handles scrolling, channels and motion preferences. `pip.js` draws the mascot on Canvas. `models.js` loads Three.js for the project scenes with a Canvas fallback. `studio.js` runs the interactive examples and skills panel.

Sound starts off. Pause freezes motion, and the site respects reduced motion preferences. Font and Three.js licenses are in `assets/`.
