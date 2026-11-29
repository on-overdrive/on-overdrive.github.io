# Overdrive website

The website of [Overdrive](https://github.com/on-overdrive/overdrive), served by
GitHub Pages at <https://on-overdrive.github.io/>. Plain HTML, CSS and a little
JavaScript, with no build step. Visits are measured with a self-hosted Umami
instance, loaded by `script.js` only after the visitor accepts.

Preview it locally:

```sh
python3 -m http.server 8000
```

Pushing to `main` publishes the site.

The screenshots in `assets/` are converted and cropped with `cwebp` from
`docs/assets/` in the application repository.
