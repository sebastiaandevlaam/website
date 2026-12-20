import { toHttpsUrl, safeHref } from '@/utils/contentful';

// Renders inline content nodes (text, hyperlinks) within a block
const renderInline = (node, index) => {
    if (node.nodeType === 'text') {
        let content = node.value;
        if (!content) return null;
        if (node.marks?.some(m => m.type === 'bold')) content = <strong key={index}>{content}</strong>;
        else if (node.marks?.some(m => m.type === 'italic')) content = <em key={index}>{content}</em>;
        else content = <span key={index}>{content}</span>;
        return content;
    }
    if (node.nodeType === 'hyperlink') {
        const href = node.data?.uri || '#';
        const isExternal = href.startsWith('http') || href.startsWith('//');
        const text = node.content?.map((child) => child.value).join('') ?? '';
        return (
            <a
                key={index}
                href={safeHref(href)}
                {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
                {/* Fall back to the href so an editor linking whitespace can't
                    produce a link with no accessible name. */}
                {text.trim() ? text : href}
            </a>
        );
    }
    return null;
};

// A table cell holds paragraphs. One paragraph (the usual case) is rendered
// straight into the cell, so cells don't pick up paragraph margins; several
// keep their <p>s so the breaks survive.
const renderCell = (cell) => {
    const paragraphs = (cell.content || []).filter((p) => p.nodeType === 'paragraph');
    if (paragraphs.length === 1) return paragraphs[0].content?.map(renderInline);
    return paragraphs.map((p, i) => <p key={i}>{p.content?.map(renderInline)}</p>);
};

// Contentful marks a header row by making its cells table-header-cell (the
// editor's "Enable table header" toggle). That row becomes <thead> so screen
// readers announce the column names with every cell.
const renderTable = (node, index) => {
    const rows = (node.content || []).filter((r) => r.nodeType === 'table-row');
    if (rows.length === 0) return null;
    const isHeaderRow = (row) => row.content?.length > 0 && row.content.every((c) => c.nodeType === 'table-header-cell');
    const head = isHeaderRow(rows[0]) ? rows[0] : null;
    const bodyRows = head ? rows.slice(1) : rows;
    const renderRow = (row, r) => (
        <tr key={r}>
            {row.content?.map((cell, c) => cell.nodeType === 'table-header-cell'
                ? <th key={c} scope={row === head ? 'col' : 'row'}>{renderCell(cell)}</th>
                : <td key={c}>{renderCell(cell)}</td>)}
        </tr>
    );
    // The wrapper scrolls sideways on a phone instead of widening the page.
    return (
        <div key={index} className="rich-text-table">
            <table>
                {head && <thead>{renderRow(head, 0)}</thead>}
                <tbody>{bodyRows.map((row, r) => renderRow(row, r))}</tbody>
            </table>
        </div>
    );
};

const HEADING_LEVELS = { 'heading-2': 2, 'heading-3': 3, 'heading-4': 4, 'heading-5': 5, 'heading-6': 6 };

// A rich-text body sits beneath the heading that introduces it, so its own
// headings must start one level below that and may not skip a level. Editors
// reach for "Heading 4" freely, which produced an h2 -> h4 jump on /volunteer.
// Rather than police the content, shift every heading in the body by the same
// amount so the shallowest authored level lands on the first allowed level;
// relative depth is preserved.
//
// `baseLevel` is the level of the heading above this body: 2 for a normal
// section title, 1 where that title was promoted to <h1> (a page with no hero)
// or where the body follows an <h1> directly, as on a news post.
const headingShift = (content, baseLevel) => {
    const levels = content
        .filter((n) => n.nodeType in HEADING_LEVELS)
        .map((n) => HEADING_LEVELS[n.nodeType]);
    return levels.length ? baseLevel + 1 - Math.min(...levels) : 0;
};

// Helper to render basic rich text structure
const RichTextRenderer = ({ body, baseLevel = 2 }) => {
    if (!body || !body.content) return null;
    const topLevel = baseLevel + 1;
    const shift = headingShift(body.content, baseLevel);
    return body.content.map((node, index) => {
        if (node.nodeType === 'paragraph') {
            return <p key={index}>{node.content?.map(renderInline)}</p>;
        }
        if (node.nodeType in HEADING_LEVELS) {
            const authored = HEADING_LEVELS[node.nodeType];
            const Tag = `h${Math.min(6, Math.max(topLevel, authored + shift))}`;
            // The rt-h* class keeps the size the editor picked, so re-levelling
            // is a semantic change only.
            return <Tag key={index} className={`rt-h${authored}`}>{node.content?.map(renderInline)}</Tag>;
        }
        if (node.nodeType === 'unordered-list') {
            return <ul key={index}>{node.content?.map((item, i) => <li key={i}>{item.content?.map((p) => p.content?.map(renderInline))}</li>)}</ul>;
        }
        if (node.nodeType === 'ordered-list') {
            return <ol key={index}>{node.content?.map((item, i) => <li key={i}>{item.content?.map((p) => p.content?.map(renderInline))}</li>)}</ol>;
        }
        if (node.nodeType === 'table') {
            return renderTable(node, index);
        }
        if (node.nodeType === 'embedded-asset-block') {
            const file = node.data?.target?.fields?.file;
            const title = node.data?.target?.fields?.title;
            const description = node.data?.target?.fields?.description;
            if (!file?.url) return null;
            const url = toHttpsUrl(file.url);
            const contentType = file.contentType || '';
            if (contentType.startsWith('image/')) {
                return (
                    <figure key={index} className="rich-text-image">
                        <img src={url} alt={description || title || ''} loading="lazy" />
                        {description && <figcaption>{description}</figcaption>}
                    </figure>
                );
            }
            // Non-image asset — render as a download link
            return (
                <p key={index}>
                    <a href={url} target="_blank" rel="noopener noreferrer">{title || 'Download'}</a>
                </p>
            );
        }
        return null;
    });
};

export default RichTextRenderer;
