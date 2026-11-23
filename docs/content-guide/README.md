# Editor guides (Word + PDF)

Two guides for Contentful editors share one look (`docs/guide-kit/kit.cjs`),
matching the original hand-edited Content Editor Guide:

| Guide | Source | Output |
|---|---|---|
| Content Editor Guide | `content-guide/build.cjs` | `content-editor-guide.docx`, `Holliston Pantry Shelf - Website Content Guide.pdf` |
| Monthly Update Guide | `monthly-update-guide/build.cjs` | `monthly-update-guide.docx`, `Holliston Pantry Shelf - Monthly Update Guide.pdf` |

```bash
npm install --no-save docx@9.5.0             # not a project dependency
node docs/content-guide/build.cjs            # docx, then PDF via Microsoft Word
node docs/monthly-update-guide/build.cjs
NO_PDF=1 node docs/content-guide/build.cjs   # docx only
```

The PDF is exported by **Microsoft Word** (AppleScript), so it must be installed;
Word is sandboxed, so files are staged in
`~/Library/Containers/com.microsoft.Word/Data/Documents/hps-guides`. Word also
fills in the table of contents page numbers. Edit the `.cjs` content files,
not the `.docx` — a rebuild overwrites hand edits.

## Screenshots

- `content-guide/screens`, and the `w*` files in `monthly-update-guide/screens`:
  `node docs/content-guide/capture-website.cjs` (live site, published content).
- `c*` / `m*` in `monthly-update-guide/screens`: Contentful and Live Preview,
  captured by hand-driven Chrome using the unpublished draft
  **“TEST – Monthly update”** (News Post `26MkbZSPeKyof3o0V9NkdH`). The orange
  outlines come from `docs/campaign-guide/annotate.mjs`. Keep that draft
  unpublished if you want to re-capture; otherwise it can be deleted.

The older `create-guide.cjs`, `generate-pdf.cjs`, `content-editor-guide.{md,html,pdf}`
in `docs/` are the March 2026 edition and are superseded by these.
