<p align="center">
  <img src="https://raw.githubusercontent.com/KorawitJung/Christmas_Time_GitHubProfile/output/christmas.svg" width="100%" alt="A pixel-art Christmas room with a fireplace, a tree and a window with falling snow" />
</p>

# Christmas time

A pixel-art Christmas room for a GitHub profile README, in 18-bit color. The fire flickers, snow falls outside the window and the tree lights twinkle. Once a minute Santa's sleigh crosses the window.

The tree has one ornament for each day of the month: 1 on the 1st, 31 on the 31st. On 24, 25 and 26 December, presents fill the space under the tree.

## How it works

`.github/workflows/christmas.yml` runs at 00:05 Bangkok time every day. It runs the tests, draws `dist/christmas.svg` for today's date in `Asia/Bangkok`, and force-pushes that file to the `output` branch. The scene is drawn as a smooth vector picture, rasterized with resvg, and averaged into 8×8 blocks in 18-bit color. The published SVG holds only those squares, so it looks the same at every size. The fire switches between 8 pre-drawn frames, and the snow, sleigh and lights move one block at a time with SMIL, which plays inside a README image.

## Run it locally

```sh
npm ci
node --test src/*.test.mjs
XMAS_DATE=2026-12-25 node src/render.mjs
```

`XMAS_DATE` draws the room for any date. Without it, the script uses today in `XMAS_TIMEZONE`, which defaults to `Asia/Bangkok`.

## Show it on your profile

Add this to the `README.md` of your profile repository, the one named after your username:

```html
<img src="https://raw.githubusercontent.com/KorawitJung/Christmas_Time_GitHubProfile/output/christmas.svg" width="100%" alt="A pixel-art Christmas room" />
```
