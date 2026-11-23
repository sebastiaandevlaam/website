// Builds the Content Editor Guide:
//   docs/content-editor-guide.docx
//   docs/Holliston Pantry Shelf - Website Content Guide.pdf   (exported by Word)
//
//   npm install --no-save docx@9.5.0     # once
//   node docs/content-guide/build.cjs    # NO_PDF=1 to skip the Word export
//
// Screenshots: docs/content-guide/screens (capture-website.cjs) and
// docs/monthly-update-guide/screens (Contentful screens shared with that guide).

'use strict';

const path = require('path');
const K = require('../guide-kit/kit.cjs');

const { p, lead, contentType, h1, h2, h3, bullets, numbered, mono, tip, note, important, table, iconTable } = K;
const DOCS = path.join(__dirname, '..');
const shot = (f, cap, o) => K.image(path.join(__dirname, 'screens', f), cap, o);
const cshot = (f, cap, o) => K.image(path.join(DOCS, 'monthly-update-guide', 'screens', f), cap, o);
const icon = (n) => path.join(DOCS, 'screenshots', 'icons', `${n}.png`);

const FT = [2300, 1700, 5000]; // Field / Type / Notes column widths

const body = [
  // ══ 1 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 1: How the Website Works', false),
  lead('The website is made up of pages, and each page is a stack of sections. You pick which sections to include and in what order, and Contentful (https://contentful.com) assembles the page automatically. Most sections offer a few options (background colour, image position, and so on) so you can vary the design without touching code.'),
  p('Here is how the content types relate to each other:'),
  mono(
`Site Settings ─── Announcement Header (one or more)
              ├── Navigation Menu ── Button / Link
              └── Social Link

Page ── Sections ─── Hero Section ─────────── Button / Link
                 ├── Text with Image ─────── Button / Link
                 ├── Icon Grid ───────────── Card ── Button / Link
                 ├── Contact Section ─────── Button / Link
                 ├── News List ───────────── News Post entries
                 ├── News Post section ───── one News Post
                 ├── Donation Section ────── Donation Reason ── Preset Amount
                 ├── Volunteer Section ───── Opportunity, Availability Shift
                 ├── Operation Mitten Section
                 └── Campaign Section ────── Campaign ── Campaign Item

News Post ── its own page at /news/[slug], no Page entry needed`),
  h2('The pages on the site'),
  p('Every Page entry has a **Slug**, which is its address on the website. These are the pages today:'),
  table(['Address', 'Page entry', 'Sections on it'], [
    ['/', 'Homepage', 'Hero, Latest News, Our Mission, Need Food Assistance?, Support Our Work, Get In Touch'],
    ['/about', 'About Us', 'Our Mission, Board of Directors'],
    ['/get-help', 'Get Help', 'Hero, How to shop at the pantry, Additional Resources'],
    ['/support', 'Support Us', 'Hero, Support Our Work'],
    ['/donate', 'Donate Funds', 'Hero, Donate (form), How to donate'],
    ['/donate-food', 'Donate Food', 'Hero, Food items needed (with video), Food Donation Guidelines'],
    ['/volunteer', 'Volunteer', 'Hero, Ways to Volunteer, Volunteer Application (form)'],
    ['/how-kids-can-help', 'How Kids Can Help', 'Hero, Participate In Food Drives & Fundraisers'],
    ['/contact', 'Contact Page', 'Hero, Location, Hours of Operation, Contact Information'],
    ['/news', 'News & Announcements', 'News & Announcements (list of all posts)'],
    ['/president', 'President', 'Hero, Karen Jewett, President'],
    ['/accessibility', 'Accessibility', 'Accessibility Statement (linked from every footer)'],
  ], [1800, 2200, 5000]),
  note('An address that matches no published Page entry shows a friendly “Page not found” message, so a mistyped link never shows a broken page.'),

  h2('What is new in this edition'),
  bullets([
    '**Live Preview** — edit a page and watch it change next to the editor (Chapter 2).',
    '**Photos** — how to upload them and why the Description field matters (Chapter 2).',
    '**New sections:** Donation, Volunteer, Operation Mitten and Campaign (Chapter 5).',
    '**Video** — a Text with Image section can show a YouTube video instead of a photo.',
    '**Site Settings:** a header tagline, a footer address, and more than one announcement banner.',
    '**SEO Title and SEO Description** on every page.',
    '**Correction:** news lists follow the order of their **Posts** field, not the publish date (News List Section).',
    'Two companion guides: the **Monthly Update Guide** (publishing a news post step by step) and the **Campaign Guide** (Duck Drop and ticket sales).',
  ]),

  // ══ 2 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 2: Working in Contentful'),
  lead('Every piece of content is an entry. You open an entry, change its fields and publish it. Nothing you type reaches the website until you publish.'),
  h2('Draft, Changed and Published'),
  table(['Status', 'What it means', 'On the website'], [
    ['Draft', 'A new entry that has never been published.', 'Not visible. Only Live Preview shows it.'],
    ['Changed', 'Published before, edited since. The edits are saved but not yet live.', 'Still shows the last published version.'],
    ['Published', 'Live, and nothing is waiting.', 'Shows exactly what you see in Contentful.'],
  ], [1500, 3900, 3600]),
  p('Contentful saves as you type, so there is no Save button. The green button in the sidebar is **Publish** for a draft, and **Change status → Publish changes** for an entry that is already live. After publishing, reload the website; changes normally appear within a minute.'),
  important('Publishing an entry does not publish the entries it links to. A draft section, post or photo never appears on the website, even when the entry linking to it is published. Always publish the linked item first, then the entry that links to it.'),

  h2('Live Preview'),
  p('Live Preview shows the real website next to the editor, including drafts, and updates as you type. It is the easiest way to check your work before publishing.'),
  numbered([
    'Open any Page or News Post entry.',
    'In the right-hand sidebar, under **Preview**, click **Open Live Preview**.',
    'The editor moves to a narrow panel on the left and the website appears on the right. Type in a field and the page updates within a second.',
    'Hover over text on the page: editable parts get a dotted outline and a blue **Edit** button. Click **Edit** to jump to that field — even when it belongs to another entry, such as a section on a page.',
    'Use the icons above the preview to switch to the **mobile** view, refresh the preview, or open it in a new tab.',
  ]),
  cshot('c07-live-preview-overview.jpg', 'Live Preview: the editor on the left, the draft post on the right.'),
  cshot('c21b-inspector-edit.jpg', 'Hovering over a section shows a blue Edit button that opens it in the editor panel.'),
  tip('Live Preview only works for entries that have their own address: pages (by their Slug) and news posts (/news/[slug]). To preview a section, open the page it sits on and click Edit on the section.'),

  h2('Photos and other media'),
  p('Photos live in the **Media** tab as _assets_. One asset can be used in many places.'),
  numbered([
    'Click **Media** in the top bar, then **Add asset → Single asset** (or **Multiple assets** for several at once).',
    'Drop the photo file in the upload area, or click to browse.',
    'Fill in **Title** — a name to find it again, e.g. `November 2026 – food drive volunteers`.',
    'Fill in **Description** — one sentence saying what the photo shows. The website uses it as the text read aloud by screen readers, and as the caption under photos inside a news post.',
    'Click **Publish**. An unpublished photo does not appear on the website, even if the entry using it is published.',
  ]),
  cshot('m02-add-asset-menu.jpg', 'Media → Add asset.'),
  cshot('m03-asset-editor.jpg', 'An asset: Title, Description (alt text) and the File.', { maxH: 420 }),
  tip('You can also upload a photo straight from an image field: click **Add media → Add new media**, or **Create new asset** in the picker. Either way, fill in the Description and publish the photo.'),
  p('Use JPG photos around 2,000 pixels wide, under about 2 MB. Phone photos are fine; very large files make pages slow to load.'),

  // ══ 3 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 3: Global Elements (Site Settings)'),
  lead('Site Settings is a single entry that controls what appears on every page: the announcement banners, the header and the footer.'),
  shot('01-announcement-and-header.jpg', 'The announcement banner and header — controlled via Site Settings.'),
  table(['Field', 'Type', 'Notes'], [
    ['Site Name', 'Text', 'Shown at the top of the footer, and used in the browser tab title.'],
    ['Logo Text', 'Text', 'The large name next to the logo in the header.'],
    ['Site Tagline', 'Text', 'Small line under the logo text (e.g. “Neighbors Helping Neighbors”).'],
    ['Default Contact Phone', 'Text', 'Used in the footer and by Contact Sections set to use Site Settings.'],
    ['Default Contact Email', 'Text', 'Same as above, for email.'],
    ['Footer Address', 'Long text', 'Street address in the footer. Line breaks are kept.'],
    ['Footer Tagline', 'Text', 'Short sentence under the site name in the footer.'],
    ['Footer Copyright Text', 'Text', 'Follows “© [current year]” at the bottom. The year updates itself.'],
    ['Header Navigation Menu', 'Navigation Menu', 'The links in the header. See Navigation Menu below.'],
    ['Footer Navigation Menu', 'Navigation Menu', 'Not shown on the website at the moment.'],
    ['Social Media Links', 'Social Links', 'Icons in the footer.'],
    ['Announcement Header', 'Announcements', 'One or more banners at the very top. See below.'],
  ], FT),

  h2('Announcement Header'),
  p('The coloured banner at the very top of every page. You can add several Announcement Header entries; each active one shows as its own bar, in the order listed in Site Settings.'),
  table(['Field', 'Type', 'Notes'], [
    ['Is Active', 'Yes/No', 'Master on/off switch. Turn off to hide without deleting the entry.'],
    ['Text', 'Text (Markdown)', 'The message. Bold, italic and links are supported.'],
    ['Link URL', 'Text', 'Optional link shown after the message.'],
    ['Link Text', 'Text', 'Label for that link. Defaults to “Details” if left blank.'],
    ['Start Date', 'Date', 'The banner does not appear before this date.'],
    ['End Date', 'Date', 'The banner disappears automatically after this date.'],
  ], FT),
  tip('Use Start and End dates for time-sensitive announcements (food drives, holiday closures). Set them up in advance and they appear and disappear automatically.'),

  h2('Navigation Menu'),
  p('Controls the links in the header. Each item in **Menu Items** is a Button / Link entry (Chapter 6); drag them to change the order. On phones the same links appear in the menu behind the ☰ button.'),
  note('A Button / Link with style **Primary Button** and URL `#contact` becomes the gold Contact button in the header.'),

  h2('Social Links'),
  p('Each Social Link entry adds an icon to the footer.'),
  table(['Field', 'Notes'], [
    ['Platform Name', 'Facebook, Instagram, YouTube, X, Twitter, LinkedIn, TikTok or Pinterest. The icon is picked automatically; other names show no icon.'],
    ['URL', 'Full link to the profile. Opens in a new tab.'],
  ], [2300, 6700]),

  h2('Footer'),
  shot('07-footer.jpg', 'The footer: site name, tagline and social icons; Visit & Contact; the Greater Boston Food Bank badge.'),
  p('The footer has three columns. The first two come from Site Settings (above). The Greater Boston Food Bank “Powered by” badge and the **Accessibility Statement** link are built in. The link opens the `/accessibility` page, so keep that page published.'),

  // ══ 4 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 4: Page'),
  lead('A Page entry is the container for one page on the website. Its sections are listed in order, top to bottom.'),
  table(['Field', 'Type', 'Notes'], [
    ['Internal Title', 'Text', 'Name inside Contentful only — not shown on the website.'],
    ['Slug', 'Text', 'The page address. Starts with a slash: `/` for the homepage, `/volunteer`, `/news`. Lowercase, hyphens, no spaces.'],
    ['SEO Title', 'Text', 'Optional. Text in the browser tab and in Google results. Defaults to the Site Name.'],
    ['SEO Description', 'Long text', 'Optional. One or two sentences Google may show under the title.'],
    ['Sections', 'Sections', 'The sections on the page, in order. Drag to reorder.'],
  ], FT),
  tip('Start a page with a Hero section. If a page has no hero, the title of its first section becomes the page’s main heading.'),
  important('Changing the Slug of an existing page changes its address: links in the menu, on other pages, on flyers and in Google will stop working. Update them, or leave the Slug alone.'),

  // ══ 5 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 5: Page Sections'),
  lead('Each page is built from a stack of sections. Add, remove and reorder them in the Page entry. Most sections have an **Internal Name** field: a name to recognise the entry in Contentful, never shown on the website.'),

  h2('Hero Section'),
  contentType('Section - Hero'),
  p('The large banner at the top of a page, with a headline, a short description and up to two buttons.'),
  shot('02-hero.jpg', 'Hero with an Image Background — headline, description and two buttons.'),
  table(['Field', 'Type', 'Notes'], [
    ['Headline', 'Text', 'Large heading. Keep it short.'],
    ['Description', 'Text', 'One or two sentences below the headline.'],
    ['Primary Button', 'Button / Link', 'Main call to action (e.g. Get Help).'],
    ['Secondary Button', 'Button / Link', 'Optional second action (e.g. Support Us).'],
    ['Background Style', 'Dropdown', 'Colour or photo. Defaults to Red Background. See Chapter 7.'],
    ['Background Image', 'Image', 'Only used when Background Style is Image Background.'],
  ], FT),

  h2('Text with Image Section'),
  contentType('Section - Text with Image'),
  p('Text on one side and a photo (or a YouTube video) on the other. The workhorse for regular content: About Us, how-to pages, guidelines.'),
  shot('03-text-with-image.jpg', 'Our Mission — title, lead paragraph, body text and photo side by side.'),
  table(['Field', 'Type', 'Notes'], [
    ['Title', 'Text', 'Section heading (shown in red).'],
    ['Lead Paragraph', 'Text', 'Optional bold intro shown above the body.'],
    ['Body', 'Rich Text', 'Full content: headings, lists, bold, italic, links, embedded photos.'],
    ['Video URL', 'Text', 'Optional YouTube link (`youtube.com/watch?v=…` or `youtu.be/…`). When filled in, the video replaces the image.'],
    ['Image', 'Image', 'Photo shown beside the text. Leave empty (and no video) for full-width text.'],
    ['Image Position', 'Dropdown', 'Left or Right — which side the photo or video appears on.'],
    ['Optional Link', 'Button / Link', 'Optional button or link below the body.'],
    ['Background Style', 'Dropdown', 'Default Background or Beige Background.'],
  ], FT),
  shot('12-text-with-video.jpg', 'A Text with Image section with a YouTube video (Donate Food page).', { maxH: 520 }),
  tip('Alternate Image Position (Left / Right) and Background Style across consecutive sections to create visual rhythm as visitors scroll.'),

  h2('Icon Grid Section'),
  contentType('Section - Icon Grid'),
  p('An icon and heading, a row of Cards, and an optional button underneath. Use it to present related options side by side.'),
  shot('04-icon-grid-get-help.jpg', 'Need Food Assistance? — icon, heading, three cards and a bottom button.', { maxH: 520 }),
  table(['Field', 'Type', 'Notes'], [
    ['Section Icon', 'Icon name', 'Icon above the title. See Chapter 8.'],
    ['Title', 'Text', 'Section heading.'],
    ['Lead Paragraph', 'Text', 'Optional intro sentence.'],
    ['Grid Items', 'Cards', 'Two or three Card entries. Two sit side by side; three fill the width.'],
    ['Optional Bottom Button', 'Button / Link', 'A button centred below the cards.'],
    ['Background Style', 'Dropdown', 'Default Background or Beige Background.'],
  ], FT),

  h2('Card'),
  contentType('Card'),
  p('Cards live inside an Icon Grid Section.'),
  table(['Field', 'Type', 'Notes'], [
    ['Icon', 'Icon name', 'Small icon at the top of the card. See Chapter 8.'],
    ['Title', 'Text', 'Card heading (shown in red).'],
    ['Description', 'Text (Markdown)', 'Card text. Bold, italic and links are supported.'],
    ['Optional Button/Link', 'Button / Link', 'Optional button at the bottom of the card.'],
  ], FT),

  h2('Contact Section'),
  contentType('Section - Contact'),
  p('The pantry’s phone number and email address with a Send Email button.'),
  shot('06-contact.jpg', 'Get In Touch — icon, contact details and email button.', { maxH: 420 }),
  table(['Field', 'Type', 'Notes'], [
    ['Section Icon', 'Icon name', 'Icon above the title.'],
    ['Title', 'Text', 'Section heading.'],
    ['Lead Paragraph', 'Text', 'One-line intro.'],
    ['Contact Info Source', 'Dropdown', '**Custom** uses the two fields below; anything else uses Site Settings.'],
    ['Custom Phone', 'Text', 'Only used when the source is Custom.'],
    ['Custom Email', 'Text', 'Only used when the source is Custom.'],
    ['Button', 'Button / Link', 'Its URL is replaced by `mailto:` + the email automatically.'],
    ['Background Style', 'Dropdown', 'Default Background or Beige Background.'],
  ], FT),

  h2('News List Section'),
  contentType('Section - News List'),
  p('Shows previews of News Posts. There are two on the site: **Latest News** on the homepage (Grid) and **News & Announcements** on `/news` (List).'),
  shot('08b-news-grid.jpg', 'Latest News on the homepage — Grid style shows the first three posts.', { maxH: 420 }),
  shot('08-news-list.jpg', 'News & Announcements on /news — List style, with a month filter and pages of posts.', { maxH: 560 }),
  table(['Field', 'Type', 'Notes'], [
    ['Title', 'Text', 'Section heading.'],
    ['Lead Paragraph', 'Text', 'Optional intro below the heading.'],
    ['Posts', 'News Posts', 'The posts to show, **in the order shown on the website**.'],
    ['Display Limit', 'Number', 'List style: posts per page (default 10). Not used by Grid.'],
    ['Display Style', 'Dropdown', '**List** — all posts, paginated, with a month filter. **Grid** — the first three posts as cards.'],
    ['Background Style', 'Dropdown', 'Default Background or Beige Background.'],
  ], FT),
  important('The website does not sort posts by date. It shows them in the order of the Posts field, and Grid shows only the first three. Keep the newest post at the top of both lists — use **⋯ → Move to top** on a post’s card.'),
  p('A new post must be added to **both** lists to appear in both places. The Monthly Update Guide walks through this step by step.'),

  h2('News Post'),
  contentType('News Post'),
  p('Each news item is its own News Post entry. A published post automatically gets its own page at `/news/[slug]`, with no Page entry needed.'),
  shot('09-news-post.jpg', 'A full news post: date, title, author, summary, featured image and body.', { maxH: 620 }),
  table(['Field', 'Type', 'Notes'], [
    ['Title', 'Text', 'The post headline.'],
    ['Slug', 'Text', 'Its address after `/news/`. Filled in from the Title while the post is a draft. Lowercase, hyphens, no spaces — and unique.'],
    ['Summary', 'Text', 'One or two sentences shown in the news lists and at the top of the post. Plain text: Markdown formatting is not shown.'],
    ['Publish Date', 'Date', 'Shown on the post and used by the month filter. It does not change the order of the lists.'],
    ['Body', 'Rich Text', 'Full content: headings, lists, bold, italic, links and embedded photos.'],
    ['Featured Image', 'Image', 'Optional photo at the top of the post and on its preview card.'],
    ['Author', 'Text', 'Shown as “By …” under the title.'],
  ], FT),
  tip('Include the month and year in a monthly update’s slug (e.g. `november-2026-at-the-pantry`). Two posts with the same slug fight over one address.'),

  h2('News Post Section'),
  contentType('Section - News Post'),
  p('Places one complete News Post on an ordinary page, as a section. You rarely need it: posts already have their own pages.'),
  table(['Field', 'Type', 'Notes'], [
    ['Internal Name', 'Text', 'Name inside Contentful only.'],
    ['Post', 'News Post', 'The post to show.'],
    ['Background Style', 'Dropdown', 'Default Background or Beige Background.'],
  ], FT),

  h2('Donation Section'),
  contentType('Section - Donation'),
  p('The online donation form on `/donate`. Donors choose a reason and an amount and pay securely on Stripe; every donation is logged to the donations Google Sheet.'),
  shot('10-donation.jpg', 'The donation form.', { maxH: 560 }),
  table(['Field', 'Type', 'Notes'], [
    ['Title', 'Text', 'Form heading.'],
    ['Intro Text', 'Long text (Markdown)', 'Text above the form.'],
    ['Reasons', 'Donation Reasons', 'The “reason for donation” dropdown, in this order. The first is pre-selected.'],
    ['Show Cover Fees Checkbox', 'Yes/No', 'Offers donors the option to cover the card processing fee.'],
    ['Cover Fees Label', 'Text', 'Optional wording for that checkbox.'],
    ['Success Headline', 'Text', 'Heading on the thank-you screen (default “Thank You!”).'],
    ['Success Message', 'Long text (Markdown)', 'Text on the thank-you screen.'],
  ], FT),
  h3('Donation Reason'),
  table(['Field', 'Type', 'Notes'], [
    ['Label', 'Text', 'What donors see in the dropdown, e.g. “In honor of someone”.'],
    ['Value', 'Text', 'What is recorded in the sheet. Keep it stable once used.'],
    ['Preset Amounts', 'Preset Amounts', 'The amount buttons for this reason. Empty = $10, $25, $50, $100, $250.'],
    ['Extra Field Label', 'Text', 'Optional extra question, e.g. “Name of the person being honored”.'],
    ['Extra Field Required', 'Yes/No', 'Whether that question must be answered.'],
    ['Collect Acknowledgement', 'Yes/No', 'Asks whether the donor wants an acknowledgement letter, and where to send it.'],
    ['Acknowledgement Title / Intro Text', 'Text', 'Wording for that letter question.'],
    ['Send Confirmation Email', 'Yes/No', 'Emails the pantry about each donation with this reason. Donations of $500 or more always send one.'],
  ], FT),
  h3('Donation Preset Amount'),
  table(['Field', 'Type', 'Notes'], [
    ['Title', 'Text', 'Name inside Contentful.'],
    ['Amount', 'Number', 'Whole dollars.'],
    ['Tagline', 'Text', 'Optional line under the amount, e.g. “Feeds a family for a week”.'],
    ['Default', 'Yes/No', 'Pre-selects this amount. Set it on one amount per reason.'],
  ], FT),

  h2('Volunteer Section'),
  contentType('Section - Volunteer'),
  p('The volunteer application form on `/volunteer`. Applications are emailed to the volunteer coordinator, with Reply-To set to the applicant.'),
  shot('11-volunteer.jpg', 'The volunteer application form.', { maxH: 560 }),
  table(['Field', 'Type', 'Notes'], [
    ['Title', 'Text', 'Form heading.'],
    ['Intro Text', 'Long text (Markdown)', 'Text above the form.'],
    ['Volunteer Opportunities', 'Opportunities', 'Checkboxes for the kinds of help. Each is a Volunteer Opportunity entry with one field, Label.'],
    ['Availability Hint', 'Text', 'Optional line under the availability question.'],
    ['Availability Shifts', 'Shifts', 'Checkboxes for when people can help. Each is an Availability Shift entry with one field, Label.'],
    ['Student Options', 'List', 'Answers to “Are you a student?”, e.g. Yes, No, Part-time.'],
    ['Success Headline / Success Body', 'Text', 'The thank-you message after submitting.'],
    ['Background Style', 'Dropdown', 'Default Background or Beige Background.'],
  ], FT),
  p('The contact-time checkboxes (Morning / Afternoon / Evening) and the field labels are built in.'),

  h2('Operation Mitten Section'),
  contentType('Section - Operation Mittens'),
  p('The online Operation Mitten Participation Form: families request holiday gifts for their children. Each child becomes one row in the Operation Mitten Google Sheet. Families can switch the form to one of 13 languages; answers are always recorded in English.'),
  table(['Field', 'Type', 'Notes'], [
    ['Title / Intro Text', 'Text', 'Heading and introduction.'],
    ['Eligibility Note', 'Long text (Markdown)', 'Optional callout, e.g. “children 18 or younger”, “complete in English”.'],
    ['Pickup Information', 'Long text (Markdown)', 'Optional callout below the form.'],
    ['Max Children', 'Number', 'Largest number of children a family can choose. Default 4, maximum 12.'],
    ['Gender / Holiday / Color / Interest Options', 'Lists', 'The choices offered. A holiday called `Other` asks the family to type theirs. Leave colours or interests empty to hide that question.'],
    ['Open Date / Close Date', 'Date', 'Outside this window the form is replaced by the Closed Message. Leave both empty to keep it open.'],
    ['Closed Message', 'Long text (Markdown)', 'Shown when the form is closed.'],
    ['Success Headline / Success Body', 'Text', 'The thank-you message.'],
    ['Background Style', 'Dropdown', 'Default Background or Beige Background.'],
  ], FT),
  important('The translations follow the English wording of the intro and notes. If you change that wording, the other languages show the new English text until a developer updates the translations. New colour or interest options also appear in English until translated.'),

  h2('Campaign Section'),
  contentType('Campaign Section'),
  p('Sells something priced in Contentful — Duck Drop ducks or event tickets — with payment on Stripe. The section links to a **Campaign** entry, which holds the items, prices, dates, capacity and confirmation email.'),
  K.image(path.join(DOCS, 'campaign-guide', 'screens', 'w01-page.jpg'), 'A campaign order form (Duck Drop).', { maxH: 480 }),
  p('Setting up a campaign is covered step by step in the separate **Campaign Guide** (`docs/campaign-guide/campaign-guide.pdf`).'),

  // ══ 6 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 6: Reusable Elements — Button / Link'),
  lead('One entry type is used for every button and link: navigation, hero buttons, card buttons and section links. You can reuse the same entry in several places or create a new one each time.'),
  table(['Field', 'Type', 'Notes'], [
    ['Internal Name', 'Text', 'Name inside Contentful only.'],
    ['Text Label', 'Text', 'The visible button or link text.'],
    ['URL', 'Text', 'Where it goes: a page (`/volunteer`), a section on the same page (`#contact`), a full web address (`https://…`), an email (`mailto:…`) or a phone number (`tel:…`).'],
    ['Style', 'Dropdown', 'How it looks (see below).'],
    ['Open in New Tab', 'Yes/No', 'Yes for other websites (Google Maps, partner sites).'],
  ], FT),
  table(['Style', 'Appearance', 'Best used for'], [
    ['Primary Button', 'White with red border and text', 'The main call to action'],
    ['Secondary Button', 'Gold / beige filled', 'A second action next to a Primary Button'],
    ['Subtle Link', 'Plain text with an arrow', 'Links in cards or below text'],
  ], [2300, 3200, 3500]),
  tip('To link to a section on a page, use `#` and the section’s title in lowercase with hyphens: a section titled “Hours of Operation” on the contact page is `/contact#hours-of-operation`.'),

  // ══ 7 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 7: Background Styles'),
  lead('Most sections have a Background Style field. Use it to separate sections visually.'),
  table(['Value', 'Appearance', 'Use for'], [
    ['Default Background', 'Off-white / light cream', 'Most sections'],
    ['Beige Background', 'Warm beige', 'Alternating sections for visual rhythm'],
    ['Red Background', 'Pantry red, white text', 'Hero sections only (the hero default)'],
    ['Gray Background', 'Neutral grey, white text', 'Hero sections only'],
    ['Image Background', 'Full-width photo with dark overlay', 'Hero sections only — requires a Background Image'],
  ], [2400, 3200, 3400]),

  // ══ 8 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 8: Available Icons'),
  lead('Icons are chosen by typing the icon name exactly as shown (capitals included). They are used in Icon Grid Sections, Cards and Contact Sections.'),
  iconTable([
    [icon('ShoppingBasket'), 'ShoppingBasket', 'Shopping basket'],
    [icon('HandHeart'), 'HandHeart', 'Hand holding a heart'],
    [icon('Users'), 'Users', 'Two people'],
    [icon('Mail'), 'Mail', 'Envelope'],
    [icon('DollarSign'), 'DollarSign', 'Dollar sign'],
    [icon('PackageCheck'), 'PackageCheck', 'Package with a check mark'],
    [icon('Apple'), 'Apple', 'Apple'],
    [icon('Info'), 'Info', 'Information circle'],
    [icon('Phone'), 'Phone', 'Phone handset'],
  ]),
  tip('Need another icon? Pick one at https://lucide.dev/icons/ and ask your administrator to add it. A name that is not on this list shows no icon.'),

  // ══ 9 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 9: Formatting Text'),
  lead('Fields come in three kinds, and each formats differently.'),
  table(['Kind', 'Where', 'How to format'], [
    ['Plain text', 'Titles, Lead Paragraphs, the news Summary, button labels', 'No formatting. Line breaks are ignored except in the Footer Address.'],
    ['Markdown', 'Announcement Text, Card Description, Intro Text and Success messages of the forms', 'Toolbar buttons, or `**bold**`, `*italic*`, `[link text](https://…)`. A blank line starts a new paragraph.'],
    ['Rich Text', 'Body of Text with Image and News Post', 'Word-processor toolbar: headings, bold, italic, lists, links, quotes, and **Embed → Asset** for photos.'],
  ], [1700, 3600, 3700]),
  h2('Headings in Rich Text'),
  p('Use **Heading 2** for the main headings in a body and **Heading 3** below that. The website adjusts the heading levels behind the scenes so every page stays well-structured for screen readers, but keeps the size you picked.'),
  h2('Photos in Rich Text'),
  p('Put the cursor on an empty line, click **Embed → Asset**, then choose an existing photo or upload a new one. The photo appears full width in a news post; in a Text with Image section it floats to the side of the text. Its Description appears as the caption.'),
  cshot('m04-body-embed-menu.jpg', 'Embed → Asset adds a photo inside the body.', { maxH: 420 }),
  h2('Links'),
  p('Select the words, click the link button and paste the address. Links to other websites open in the same tab unless they are Button / Link entries with Open in New Tab set.'),

  // ══ 10 ════════════════════════════════════════════════════════════════════
  h1('Chapter 10: Common Tasks'),
  lead('Step-by-step instructions for the most common content changes.'),

  h2('Add or update an announcement banner'),
  numbered([
    'Open **Site Settings** and click the announcement under **Announcement Header** (or **Add content → Announcement Header** for a new one).',
    'Set **Is Active** to Yes. Write the **Text**; add a **Link URL** and **Link Text** if needed.',
    'Set **Start Date** and **End Date** for automatic show and hide.',
    'Publish the announcement. If it is new, also publish Site Settings.',
  ]),
  tip('To hide a banner temporarily, set Is Active to No and publish. The text is kept for next time.'),

  h2('Publish a news post or monthly update'),
  numbered([
    'Create a **News Post**, fill in Title, Slug, Summary, Publish Date, Body, Featured Image and Author. Check it in Live Preview.',
    'Publish the photos it uses, then publish the post.',
    'Open **Latest News** (homepage) and **News & Announcements** (/news). In each, add the post to **Posts**, use **⋯ → Move to top**, and publish.',
    'Check the homepage, /news and the post page on the live website.',
  ]),
  note('The separate **Monthly Update Guide** covers every click of this, with screenshots.'),

  h2('Add a new section to a page'),
  numbered([
    'Open the Page entry (or open it in Live Preview).',
    'In **Sections**, click **Add content** and choose the section type — or **Add existing content** to reuse one.',
    'Fill in the section, then go back to the page.',
    'Drag the section to its position (or use **⋯ → Move to top**).',
    'Publish the section, then publish the Page.',
  ]),

  h2('Create a new page'),
  numbered([
    'Click **Content → Add entry → Page**.',
    'Fill in **Internal Title**, **Slug** (e.g. `/food-drive`), and the SEO fields.',
    'Add sections as above — start with a Hero.',
    'Publish the sections, then the Page. It is now live at its address.',
    'To put it in the header menu: open **Site Settings → Header Navigation Menu**, add a Button / Link with the new address under **Menu Items**, drag it into place, and publish the Button / Link and the menu.',
  ]),

  h2('Change a navigation link'),
  numbered([
    'Open **Site Settings → Header Navigation Menu → Menu Items**.',
    'Open the Button / Link entry you want to change.',
    'Update the **Text Label** or **URL**, then publish.',
  ]),

  h2('Update the site-wide phone, email or address'),
  numbered([
    'Open **Site Settings**.',
    'Update **Default Contact Phone**, **Default Contact Email** or **Footer Address**, and publish.',
  ]),
  tip('The footer and every Contact Section that uses Site Settings update automatically.'),

  h2('Reorder sections on a page'),
  numbered([
    'Open the Page entry.',
    'In **Sections**, drag the section cards into the new order.',
    'Publish the Page.',
  ]),

  h2('Add a YouTube video'),
  numbered([
    'Open (or add) a **Text with Image** section.',
    'Paste the video’s YouTube address into **Video URL**.',
    'Publish. The video replaces the image beside the text.',
  ]),

  h2('Open or close the Operation Mitten form'),
  numbered([
    'Open the **Section - Operation Mittens** entry.',
    'Set **Open Date** and **Close Date**, and check the **Closed Message**.',
    'Publish. The form opens and closes by itself on those dates.',
  ]),
];

K.build({
  title: 'Content Editor Guide',
  subtitle: 'Holliston Pantry Shelf Website',
  edition: `Updated ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`,
  body,
  docx: path.join(DOCS, 'content-editor-guide.docx'),
  pdf: path.join(DOCS, 'Holliston Pantry Shelf - Website Content Guide.pdf'),
}).catch((e) => { console.error(e); process.exit(1); });
