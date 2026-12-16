# Noel Andrew portfolio: prototype and audit (for review)

This is a stage-one prototype for visual approval. It is not wired to the live site.
`noel-andrew-portfolio` and noelandrew.vercel.app are untouched.

Run it locally from this folder:

```bash
npx serve .
```

Then open the URL it prints. Opening `index.html` directly will not load the data.

| View | Hash |
|---|---|
| Homepage | `#home` |
| Work archive (filters and search) | `#work` |
| OXYMORE exhibition | `#studies` |
| Project page | `#project-<id>`, e.g. `#project-dp-world-dubai` |
| Private project library | `#library` |
| Portfolio builder | `#builder` |
| Sample technology-company portfolio | `#for-sample-technology-company--0-2-0-7x8x9x6xdx3` |
| Audit | `#audit` |
| Desktop and mobile previews | `#preview` |

- `data/library.json` is the master library and the single source of truth. Edits made in `#library` are saved as browser overrides. Export them to keep them.
- `data/source-noelandrew-portfolio-content.json` is an untouched copy of the live gallery data.
- `media/` holds copies of the existing site's media, plus YouTube thumbnails in `media/yt/`.
- No paid APIs, subscriptions or hosting are used. Suggestions come from local tag matching.

See `AUDIT.md` for the findings.
