# overdrive-site

The website of [Overdrive](https://github.com/on-overdrive/overdrive). Plain
HTML, CSS and a little JavaScript: no build step and no third-party requests.

Preview it locally:

```sh
python3 -m http.server 8000
```

Deploy by serving this folder from any static host.

The screenshots in `assets/` are converted from `docs/assets/` in the
application repository:

```sh
cwebp -q 86 -resize 2400 0 overdrive.png -o overdrive.webp
```
