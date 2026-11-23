// Shared building blocks for the Word/PDF editor guides (Content Editor Guide,
// Monthly Update Guide). Reproduces the look of the original hand-edited
// content-editor-guide.docx: white cover with the logo and a red title, red
// chapter headings, red-header tables with beige striping, gold-strip tips and
// a centred page number.
//
// The guides are built as .docx and exported to PDF by Microsoft Word (see
// exportPdf), exactly like the original — so the PDF matches it font for font.
//
// Needs the `docx` package, which is not a project dependency:
//   npm install --no-save docx@9.5.0

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
  Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
  VerticalAlign, PageNumber, PageBreak, TableOfContents, LevelFormat,
  ExternalHyperlink,
} = require('docx');

// ─── Design tokens (match the website and the original guide) ──────────────
const RED = 'A00405';
const BEIGE = 'F0EAD6';
const GOLD = 'C19A6B';
const TEXT = '4A4A4A';
const WHITE = 'FFFFFF';
const GREY = '888888';
const LGREY = 'CCCCCC';
const CAPTGREY = '999999';
const TIPBG = 'FFFBF0';
const WARNBG = 'FDF1F1';
const HEADING_FONT = 'Nunito Sans';
const BODY_FONT = 'Open Sans';
const MONO_FONT = 'Courier New';

// A4, 2.5 cm margins.
const PAGE = { width: 11906, height: 16838 };
const MARGIN = 1418;
const CONTENT_W = 9000;           // DXA
const CONTENT_PX = 600;           // the same width in docx image pixels (96 dpi)

const ASSETS = path.join(__dirname, '..', '..', 'src', 'assets');

// ─── Inline markup ─────────────────────────────────────────────────────────
// Body strings may use **bold**, _italic_ and `code`. Keeps the content files
// readable while still producing proper runs.
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/g;
  let last = 0;
  let m;
  const plain = (t) => new TextRun({ text: t, font: BODY_FONT, size: 20, color: TEXT, ...base });
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(plain(text.slice(last, m.index)));
    const tok = m[0];
    if (tok.startsWith('**')) out.push(new TextRun({ text: tok.slice(2, -2), font: BODY_FONT, size: 20, color: TEXT, ...base, bold: true }));
    else if (tok.startsWith('`')) out.push(new TextRun({ text: tok.slice(1, -1), font: MONO_FONT, size: 19, color: RED, ...base }));
    else out.push(new TextRun({ text: tok.slice(1, -1), font: BODY_FONT, size: 20, color: TEXT, ...base, italics: true }));
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(plain(text.slice(last)));
  return out;
}

// ─── Blocks ────────────────────────────────────────────────────────────────
const p = (text, opts = {}) => new Paragraph({
  spacing: { after: opts.after ?? 120 },
  keepNext: opts.keepNext,
  children: runs(text, opts.run),
});

const lead = (text) => p(text, { after: 160 });

const contentType = (ct) => new Paragraph({
  spacing: { after: 60 },
  children: [new TextRun({ text: `Content type: ${ct}`, font: BODY_FONT, size: 18, color: GREY, italics: true })],
});

const h1 = (text, pageBreak = true) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  pageBreakBefore: pageBreak,
  keepNext: true,
  spacing: { before: 480, after: 240 },
  children: [new TextRun({ text, font: HEADING_FONT, size: 40, bold: true, color: RED })],
});

const h2 = (text, opts = {}) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  pageBreakBefore: opts.pageBreak,
  keepNext: true,
  spacing: { before: 360, after: 180 },
  children: [new TextRun({ text, font: HEADING_FONT, size: 28, bold: true, color: RED })],
});

// h3 is used for the numbered steps of a walkthrough, so it also stays with
// what follows.
const h3 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_3,
  keepNext: true,
  spacing: { before: 280, after: 100 },
  children: [new TextRun({ text, font: BODY_FONT, size: 22, bold: true, color: TEXT })],
});

const spacer = (after = 120) => new Paragraph({ spacing: { after }, children: [] });

// Bulleted and numbered lists. Each call to numbered() starts again at 1.
let listInstance = 0;
const bullets = (items) => items.map((t) => new Paragraph({
  numbering: { reference: 'bullets', level: 0 },
  spacing: { after: 60 },
  children: runs(t),
}));
const numbered = (items) => {
  listInstance += 1;
  const instance = listInstance;
  return items.map((t) => new Paragraph({
    numbering: { reference: 'numbers', level: 0, instance },
    spacing: { after: 80 },
    children: runs(t),
  }));
};

// Monospace block, used for the content-model diagram and URLs.
const mono = (text) => text.split('\n').map((line, i, all) => new Paragraph({
  spacing: { after: i === all.length - 1 ? 160 : 0 },
  children: [new TextRun({ text: line || ' ', font: MONO_FONT, size: 17, color: TEXT })],
}));

const link = (text, url) => new Paragraph({
  spacing: { after: 120 },
  children: [new ExternalHyperlink({ link: url, children: [new TextRun({ text, font: BODY_FONT, size: 20, color: RED, underline: {} })] })],
});

// ─── Callouts ──────────────────────────────────────────────────────────────
const noBorder = { style: BorderStyle.NONE, size: 0, color: WHITE };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
const tableNoBorders = { ...noBorders, insideHorizontal: noBorder, insideVertical: noBorder };

function callout(label, text, strip, bg) {
  const paras = (Array.isArray(text) ? text : [text]).map((t, i, all) => new Paragraph({
    spacing: { after: i === all.length - 1 ? 0 : 80 },
    children: [
      ...(i === 0 ? [new TextRun({ text: `${label}: `, font: BODY_FONT, size: 20, italics: true, bold: true, color: TEXT })] : []),
      ...runs(t, { italics: true }),
    ],
  }));
  return [
    new Table({
      width: { size: CONTENT_W, type: WidthType.DXA },
      columnWidths: [200, CONTENT_W - 200],
      borders: tableNoBorders,
      rows: [new TableRow({
        cantSplit: true,
        children: [
          new TableCell({ width: { size: 200, type: WidthType.DXA }, borders: noBorders, shading: { fill: strip, type: ShadingType.CLEAR }, children: [new Paragraph({ children: [] })] }),
          new TableCell({ width: { size: CONTENT_W - 200, type: WidthType.DXA }, borders: noBorders, shading: { fill: bg, type: ShadingType.CLEAR }, margins: { top: 100, bottom: 100, left: 160, right: 120 }, children: paras }),
        ],
      })],
    }),
    spacer(160),
  ];
}
const tip = (text) => callout('Tip', text, GOLD, TIPBG);
const note = (text) => callout('Note', text, GOLD, TIPBG);
const important = (text) => callout('Important', text, RED, WARNBG);

// ─── Tables ────────────────────────────────────────────────────────────────
const cellBorder = { style: BorderStyle.SINGLE, size: 1, color: LGREY };
const cellBorders = { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder };

function table(headers, rows, colWidths) {
  const total = colWidths.reduce((a, b) => a + b, 0);
  const scale = CONTENT_W / total;
  const widths = colWidths.map((w) => Math.round(w * scale));
  const cell = (txt, w, fill, header) => new TableCell({
    width: { size: w, type: WidthType.DXA },
    borders: cellBorders,
    shading: { fill, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: String(txt).split('\n').map((line) => new Paragraph({
      spacing: { after: 0 },
      children: header
        ? [new TextRun({ text: line, font: BODY_FONT, size: 20, bold: true, color: WHITE })]
        : runs(line, { size: 19 }),
    })),
  });
  return [
    new Table({
      width: { size: CONTENT_W, type: WidthType.DXA },
      columnWidths: widths,
      rows: [
        new TableRow({ tableHeader: true, cantSplit: true, children: headers.map((h, i) => cell(h, widths[i], RED, true)) }),
        ...rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((c, ci) => cell(c, widths[ci], ri % 2 === 1 ? BEIGE : WHITE, false)) })),
      ],
    }),
    spacer(200),
  ];
}

// ─── Images ────────────────────────────────────────────────────────────────
// Pixel size of a JPEG or PNG, read from its header.
function imageSize(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), type: 'png' };
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i += 1; continue; }
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7), type: 'jpg' };
    }
    i += 2 + len;
  }
  throw new Error('Unknown image format');
}

const missing = [];

// A screenshot scaled to the text width (or `width` px), never taller than
// `maxH` px so a long page capture still fits on one page.
function image(file, caption, { width = CONTENT_PX, maxH = 640 } = {}) {
  if (!fs.existsSync(file)) {
    missing.push(file);
    return [p(`[Screenshot missing: ${path.basename(file)}]`, { run: { color: RED } })];
  }
  const data = fs.readFileSync(file);
  const { w, h, type } = imageSize(data);
  let tw = Math.min(width, w);
  let th = Math.round((h / w) * tw);
  if (th > maxH) { tw = Math.round((maxH / th) * tw); th = maxH; }
  const out = [new Paragraph({
    alignment: AlignmentType.CENTER,
    keepNext: Boolean(caption),
    spacing: { before: 60, after: caption ? 60 : 200 },
    children: [new ImageRun({ type, data, transformation: { width: tw, height: th }, altText: { title: caption || '', description: caption || '', name: path.basename(file) } })],
  })];
  if (caption) {
    out.push(new Paragraph({
      spacing: { after: 220 },
      children: [new TextRun({ text: caption, font: BODY_FONT, size: 18, italics: true, color: CAPTGREY })],
    }));
  }
  return out;
}

// Small inline icon row for the icon table.
function iconRun(file, px = 22) {
  const data = fs.readFileSync(file);
  return new ImageRun({ type: 'png', data, transformation: { width: px, height: px }, altText: { title: '', description: '', name: path.basename(file) } });
}

function iconTable(rows) {
  const widths = [1100, 3000, 4900];
  const head = ['Icon', 'Icon Name', 'Description'];
  const hc = (t, w) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cellBorders, shading: { fill: RED, type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ children: [new TextRun({ text: t, font: BODY_FONT, size: 20, bold: true, color: WHITE })] })] });
  const dc = (children, w, fill, center) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cellBorders, shading: { fill, type: ShadingType.CLEAR }, verticalAlign: VerticalAlign.CENTER, margins: { top: 60, bottom: 60, left: 120, right: 120 }, children: [new Paragraph({ alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT, children })] });
  return [
    new Table({
      width: { size: CONTENT_W, type: WidthType.DXA },
      columnWidths: widths,
      rows: [
        new TableRow({ tableHeader: true, children: head.map((h, i) => hc(h, widths[i])) }),
        ...rows.map(([file, name, desc], ri) => {
          const fill = ri % 2 === 1 ? BEIGE : WHITE;
          return new TableRow({ cantSplit: true, children: [dc([iconRun(file)], widths[0], fill, true), dc(runs(`\`${name}\``), widths[1], fill), dc(runs(desc), widths[2], fill)] });
        }),
      ],
    }),
    spacer(200),
  ];
}

// ─── Document ──────────────────────────────────────────────────────────────
const pageProps = { page: { size: PAGE, margin: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN } } };

const pageFooter = () => new Footer({
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ children: [PageNumber.CURRENT], font: BODY_FONT, size: 18, color: GREY })],
  })],
});

function cover({ title, subtitle, edition }) {
  const logo = fs.readFileSync(path.join(ASSETS, 'hps_logo.png'));
  return {
    properties: { ...pageProps, verticalAlign: VerticalAlign.CENTER },
    children: [
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 480 }, children: [new ImageRun({ type: 'png', data: logo, transformation: { width: 208, height: 208 }, altText: { title: 'Holliston Pantry Shelf logo', description: 'Logo', name: 'logo' } })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: title, font: HEADING_FONT, size: 64, bold: true, color: RED })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 1200 }, children: [new TextRun({ text: subtitle, font: HEADING_FONT, size: 36, color: RED })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: edition, font: BODY_FONT, size: 20, color: GREY })] }),
    ],
  };
}

function buildDocument({ title, subtitle, edition, body }) {
  return new Document({
    creator: 'Holliston Pantry Shelf',
    title: `${title} — ${subtitle}`,
    features: { updateFields: true },
    styles: {
      default: { document: { run: { font: BODY_FONT, size: 20, color: TEXT } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: HEADING_FONT, size: 40, bold: true, color: RED }, paragraph: { spacing: { before: 480, after: 240 }, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: HEADING_FONT, size: 28, bold: true, color: RED }, paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 1 } },
        { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: BODY_FONT, size: 22, bold: true, color: TEXT }, paragraph: { spacing: { before: 280, after: 100 }, outlineLevel: 2 } },
      ],
    },
    numbering: {
      config: [
        { reference: 'numbers', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 360 } } } }] },
        { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 360 } } } }] },
      ],
    },
    sections: [
      cover({ title, subtitle, edition }),
      {
        properties: pageProps,
        footers: { default: pageFooter() },
        children: [
          h1('Table of Contents', false),
          new TableOfContents('Table of Contents', { hyperlink: true, headingStyleRange: '1-2' }),
          new Paragraph({ children: [new PageBreak()] }),
        ],
      },
      { properties: pageProps, footers: { default: pageFooter() }, children: body },
    ],
  });
}

// ─── Word → PDF ────────────────────────────────────────────────────────────
// Word is sandboxed and can only open files inside its own container, so the
// docx is staged there, Word refreshes the table of contents and saves a PDF,
// and the PDF is copied back.
const WORD_DIR = path.join(os.homedir(), 'Library', 'Containers', 'com.microsoft.Word', 'Data', 'Documents', 'hps-guides');
const SCRIPT = `
on run argv
  set inPath to item 1 of argv
  set outPath to item 2 of argv
  tell application "Microsoft Word"
    open (POSIX file inPath)
    delay 3
    set theDoc to active document
    try
      update (table of contents 1 of theDoc)
    end try
    save theDoc
    save as theDoc file name outPath file format format PDF
    close theDoc saving no
  end tell
end run`;

function exportPdf(docxPath, pdfPath) {
  fs.mkdirSync(WORD_DIR, { recursive: true });
  const stagedDocx = path.join(WORD_DIR, path.basename(docxPath));
  const stagedPdf = stagedDocx.replace(/\.docx$/, '.pdf');
  fs.copyFileSync(docxPath, stagedDocx);
  if (fs.existsSync(stagedPdf)) fs.unlinkSync(stagedPdf);
  execFileSync('osascript', ['-e', SCRIPT, stagedDocx, stagedPdf], { stdio: 'inherit' });
  fs.copyFileSync(stagedPdf, pdfPath);
  // Word saved the docx with its page-numbered table of contents filled in;
  // keep that version, so the .docx opens without an "update fields" prompt.
  fs.copyFileSync(stagedDocx, docxPath);
}

async function build({ title, subtitle, edition, body, docx, pdf }) {
  const doc = buildDocument({ title, subtitle, edition, body: body.flat(Infinity) });
  fs.writeFileSync(docx, await Packer.toBuffer(doc));
  console.log('✓', path.relative(process.cwd(), docx));
  if (missing.length) console.warn('Missing screenshots:\n  ' + missing.join('\n  '));
  if (pdf && process.env.NO_PDF !== '1') {
    exportPdf(docx, pdf);
    console.log('✓', path.relative(process.cwd(), pdf));
  }
}

module.exports = {
  p, lead, contentType, h1, h2, h3, spacer, bullets, numbered, mono, link,
  tip, note, important, table, image, iconTable, build,
  COLORS: { RED, BEIGE, GOLD, TEXT },
};
