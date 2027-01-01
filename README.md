# kaldo-frontend

Operator desk for KALDO-TWIN, a synthetic digital twin of a Kaldo (TBRC) furnace smelting e-scrap. HTML, CSS, JavaScript modules and Three.js. No build tool and no package install are needed.

It starts on `examples/replay.json`, a labelled saved result, and switches to live results when the backend answers. The browser contains no chemistry.

## Run locally

Start the backend on port 8000 first, then serve this folder on port 5173.

```
python -m http.server 5173
```

Open http://localhost:5173. Opening `index.html` as a file does not work, because browsers block modules from `file://`.

## Host on Render

Static Site, build command `bash build.sh`, publish directory `dist`. Set the environment variable `KALDO_API_URL` to the backend HTTPS origin, or write it as `hostedAPI` in `config.js`. `build.sh` copies only the files on its list.

## Files

| Path | Purpose |
|---|---|
| `index.html`, `style.css`, `app.js`, `config.js` | shell, styling, state, settings |
| `js/charts.js` | SVG charts with hover values and a table for each chart |
| `js/vessel.js`, `js/geom.js` | Three.js vessel and level geometry |
| `js/schematic.js` | furnace section and plant flowsheet |
| `js/views.js`, `js/scenario.js` | the 19 sections and the scenario editor |
| `js/api.js` | API calls; keeps network, validation and process errors apart |
| `vendor/three` | Three.js r171, MIT licence |
| `vendor/fonts` | IBM Plex Sans, SIL Open Font Licence 1.1 |
| `tests/acceptance.py` | Playwright acceptance run |

Keys: Space plays or pauses, left and right arrows step one minute.
