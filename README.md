# The World — Friday 4 December 2026

Entry for make.fun competition **news-image-20261204**: "Sum up 4 December's
world news in one image" ($100, free, top 50 paid).

## The image

One dense broadsheet front page — masthead **THE WORLD**, dateline **FRIDAY
4 DECEMBER 2026** — covering six verified stories of that day:

1. **Russia strikes Ukraine for a third straight day** — late-night barrage
   draws continued air-defence response over the capital.
2. **India passes Women's Reservation Bill** — Parliament clears the
   women's reservation and delimitation Bills, securing a one-third quota in
   elected assemblies.
3. **Nvidia chief grilled by US Senate** — lawmakers question Jensen Huang
   over AI chip exports and industry oversight.
4. **Trump issues 63 pardons** — executive clemency orders cover a wide
   range of federal cases.
5. **Strongest El Niño on record to peak** — the UN says the strongest El
   Niño ever recorded is set to peak in December–January, with intensified
   heat and drought impacts worldwide.
6. **Gukesh draws Game 7 in Geneva** — the World Chess Championship match
   stays level as the title contenders split the point.

The image was generated for this entry (no network at run time) and is
1024×1024 px, 471,963 bytes — inside the gate limits (≤1 MiB, ≤1024×1024).

## How it runs

Node 22, standard library only. `main.ts` copies `entry.png` to
`$MAKEFUN_OUTPUT_DIR/entry.png` (default `/output`) and prints a warning on
stderr if the picture is past any gate limit.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE` (SPDX-License-Identifier: MIT).
