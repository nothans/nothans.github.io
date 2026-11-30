# nothans.github.io

Hans Scharler's page at https://nothans.github.io: his projects, the tools and games he has put on GitHub Pages, and the live CheerLights color.

It is plain HTML, CSS, and JavaScript with no build step.

## What is on the page

- The current CheerLights color, from [CheerLights Live](https://cheerlights.github.io/)'s Server-Sent Events feed at `https://wss.cheerlights.com`, or from ThingSpeak channel 1417 when that feed cannot be reached
- A string of lights and a color swatch that take the live color, with the color's name in [CheerLights Pixel](https://github.com/cheerlights/cheerlights-pixel-font)
- Four featured projects, the browser tools, the games, and the latest posts from [nothans.com](https://nothans.com)

## Run it locally

```bash
npx http-server -p 8977 .
```

Then open http://localhost:8977.
Opening `index.html` from disk also works.

## Latest posts

nothans.com's feed sends no CORS header, so the page cannot read it in the browser.
A GitHub Action (`.github/workflows/posts.yml`) runs `uv run tools/latest_posts.py` once a day and commits `index.html` when the list changed.

## License

The code is under the [MIT License](LICENSE).
CheerLights Pixel (`fonts/`) is under the [SIL Open Font License 1.1](fonts/CheerLightsPixel-OFL.txt).
