// Builds the Monthly Update Guide:
//   docs/monthly-update-guide.docx
//   docs/Holliston Pantry Shelf - Monthly Update Guide.pdf   (exported by Word)
//
//   npm install --no-save docx@9.5.0          # once
//   node docs/monthly-update-guide/build.cjs  # NO_PDF=1 to skip the Word export
//
// Screenshots in ./screens: w* from docs/content-guide/capture-website.cjs,
// c* and m* captured in Contentful with the unpublished draft
// "TEST – Monthly update" (see README.md).

'use strict';

const path = require('path');
const K = require('../guide-kit/kit.cjs');

const { p, lead, h1, h2, h3, bullets, numbered, tip, note, important, table } = K;
const DOCS = path.join(__dirname, '..');
const shot = (f, cap, o) => K.image(path.join(__dirname, 'screens', f), cap, o);

// Steps are numbered straight through the guide, so "Step 14" is unambiguous
// when two people talk about it.
let n = 0;
const step = (title) => h3(`Step ${++n} — ${title}`);

const body = [
  // ══ 1 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 1: Before You Start', false),
  lead('A monthly update is a news post that tells the community what happened at the Pantry that month. This guide takes you through every click: uploading the photos, writing the post in Contentful’s Live Preview, putting it on the homepage and the news page, and checking the result on the website.'),

  h2('Where a monthly update appears'),
  p('One News Post shows up in three places. The first is automatic; the other two you set up yourself in Part D.'),
  table(['Where', 'Address', 'How it gets there'], [
    ['Its own page', 'hollistonpantryshelf.org/news/[slug]', 'Automatic as soon as the post is published.'],
    ['Homepage — “Latest News”', 'hollistonpantryshelf.org', 'Add it to the **Latest News** list and move it to the top. Only the first three posts show.'],
    ['News page — “News & Announcements”', 'hollistonpantryshelf.org/news', 'Add it to the **News & Announcements** list and move it to the top.'],
  ], [2600, 3200, 3200]),
  shot('w01-home-latest-news.jpg', 'The homepage “Latest News” — the newest update should be the first card.', { maxH: 380 }),
  shot('w02-news-page-top.jpg', 'The /news page — the newest update should be the first item.', { maxH: 300 }),
  important('The lists are not sorted by date. They show posts in the order you put them in, so a new post added at the bottom stays at the bottom — and on the homepage, it would not show at all. Part D shows how to move it to the top.'),

  h2('What you need'),
  bullets([
    'A Contentful login with editor access to the **Website** space (app.contentful.com).',
    'The text of the update. Writing it in Word or Google Docs first makes it easy to have it checked; you then paste it in.',
    'One to four photos (JPG, phone photos are fine), and for each one a sentence saying what it shows.',
    'About 30 minutes the first time, 15 once you know the way.',
  ]),

  h2('Naming convention'),
  table(['Field', 'Use', 'Example'], [
    ['Title', '[Month] [Year] at the Pantry', 'November 2026 at the Pantry'],
    ['Slug', 'Filled in automatically from the Title', 'november-2026-at-the-pantry'],
    ['Photo titles', '[Month] [Year] – what it shows', 'November 2026 – Lions Club food drive'],
    ['Author', 'Your name, or the Pantry', 'Holliston Pantry Shelf'],
  ], [1800, 3600, 3600]),
  tip('Always include the year. Next November needs its own address; two posts with the same slug fight over one page.'),

  h2('The five parts'),
  table(['Part', 'What you do', 'Where'], [
    ['A', 'Upload and publish the photos', 'Contentful → Media'],
    ['B', 'Create the post and write it, watching it in Live Preview', 'Contentful → Content'],
    ['C', 'Publish the post', 'Contentful'],
    ['D', 'Add the post to the homepage list and the news page list', 'Contentful → Live Preview'],
    ['E', 'Check everything on the real website', 'Web browser and phone'],
  ], [900, 5300, 2800]),
  note('Nothing appears on the website until Part C. You can stop halfway and come back later — Contentful saves as you type, and your draft waits for you.'),

  // ══ 2 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 2: Part A — Upload the Photos'),
  lead('Upload all the photos for this month’s update first, so they are ready to pick when you write the post. (You can also upload from inside the post — see the tip at the end of this part.)'),

  step('Open Media'),
  p('Log in at **app.contentful.com**. Check that the top bar says **Website › master**, then click **Media**.'),
  step('Click Add asset'),
  p('Click the blue **Add asset** button at the top right, then choose **Single asset** — or **Multiple assets** to upload several photos in one go.'),
  shot('m02-add-asset-menu.jpg', 'Media → Add asset → Single asset or Multiple assets.', { maxH: 300 }),
  step('Choose the photo'),
  p('Drag the photo onto the upload area, or click it to browse to the file. Wait until the preview of the photo appears.'),
  step('Fill in Title and Description'),
  bullets([
    '**Title** — so you can find the photo again: `November 2026 – Lions Club food drive`.',
    '**Description** — one sentence describing what is in the photo: `Lions Club members unloading boxes of food at the pantry door.` The website reads this aloud to visitors using screen readers, and shows it as a caption under photos placed inside the post. Do not leave it empty.',
  ]),
  shot('m03-asset-editor.jpg', 'An uploaded photo: Title, Description and the file itself.', { maxH: 520 }),
  step('Publish the photo'),
  p('Click the green **Publish** button in the right-hand sidebar. The status changes to **Published**.'),
  important('Every photo has to be published on its own. A photo that is still a draft does not appear on the website, even inside a published post.'),
  step('Repeat for each photo'),
  p('Go back to **Media** (the arrow at the top left) and repeat Steps 2 to 5 for the other photos.'),
  tip('Uploading from inside the post works too: in the post’s Featured Image field click **Add media → Add new media**, or in the photo picker click **Create new asset**. The same rules apply — fill in the Description and publish the photo.'),
  tip('Photos around 2,000 pixels wide and under about 2 MB load quickly. Pictures straight from a phone are fine; very large files from a camera can be shrunk first.'),

  // ══ 3 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 3: Part B — Write the Post in Live Preview'),
  lead('You create the post, give it a title, and then switch to Live Preview: the editor on the left and the real website on the right, showing your draft exactly as visitors will see it and updating as you type.'),

  h2('Create the post'),
  step('Open Content and click Add entry'),
  p('Click **Content** in the top bar, then the blue **Add entry** button at the top right.'),
  shot('c01-content-add-entry.jpg', 'Content → Add entry.', { maxH: 420 }),
  step('Choose News Post'),
  p('Type `News` in the menu to filter it, then click **News Post**. A new, empty post opens. Its status is **Draft**.'),
  shot('c02-choose-news-post.jpg', 'Choose the News Post content type.', { maxH: 420 }),
  step('Type the Title'),
  p('Click the **Title** field and type the title, e.g. `November 2026 at the Pantry`.'),
  shot('c04-title.jpg', 'The Title field. The status in the sidebar is Draft.', { maxH: 330 }),
  step('Check the Slug'),
  p('The **Slug** fills itself in from the title: `november-2026-at-the-pantry`. This becomes the post’s address, `hollistonpantryshelf.org/news/november-2026-at-the-pantry`. Check it contains the month and the year. Only lowercase letters, numbers and hyphens.'),
  shot('c05-slug.jpg', 'The Slug is created from the Title.', { maxH: 300 }),
  important('Do not change the Slug after the post is published: the address changes and every link to the post (shared on Facebook, in emails) stops working.'),

  h2('Switch to Live Preview'),
  step('Click Open Live Preview'),
  p('In the right-hand sidebar, under **Preview**, click **Open Live Preview**.'),
  shot('c06-open-live-preview.jpg', 'Open Live Preview, in the sidebar of the post.', { maxH: 330 }),
  p('The screen splits in two. On the left are the fields of your post; on the right is the website, showing your draft post on its own page. Everything you type now appears on the right within a second.'),
  shot('c07-live-preview-overview.jpg', 'Live Preview: fields on the left, the post as visitors will see it on the right.'),
  tip('Hover over text in the preview: a dotted outline and a blue **Edit** button appear. Clicking **Edit** jumps to that field on the left — handy for fixing a typo you spot in the preview.'),
  note('Only you and other Contentful editors can see this preview. The public website does not show the post until Part C.'),

  h2('Fill in the fields'),
  step('Write the Summary'),
  p('One or two sentences that make people want to read on, e.g. `A busy month at the Pantry: a record food drive, new partners and a big thank-you to our volunteers.` It appears on the homepage card, in the news list, and at the top of the post.'),
  shot('c08-summary.jpg', 'The Summary appears in the preview as the highlighted opening line.', { maxH: 420 }),
  note('The Summary is plain text. Ignore the formatting toolbar above it: bold, links and line breaks are not shown on the website.'),
  step('Set the Publish Date'),
  p('Click the date box and pick the day you will publish, or type it, e.g. `23 Nov 2026`. Leave the time and time zone as they are. The date appears above the title and decides which month the post falls under in the news page’s month filter.'),
  shot('c09-publish-date.jpg', 'Publish Date — shown above the title in the preview.', { maxH: 420 }),
  step('Write the Body'),
  p('The **Body** is the update itself. Paste your text in, then format it with the toolbar:'),
  bullets([
    'Headings: put the cursor in a line, open the **Normal text** menu and choose **Heading 2** (use Heading 3 for a sub-heading).',
    'Lists: the bullet and numbered list buttons. Press Enter twice to end a list.',
    '**Bold** and _italic_: select the words and click **B** or **I**.',
    'Links: select the words, click the link button and paste the web address.',
  ]),
  shot('c10-body.jpg', 'The Body with a heading and a bullet list, and how it looks in the preview.'),
  tip('Pasting from Word or Google Docs keeps bold, lists and headings. If the text looks odd in the preview, select it, set it to **Normal text** and format it again.'),

  h2('Add the photos'),
  step('Add photos inside the Body (optional)'),
  p('Click on an empty line where the photo should go, then click **Embed** and choose **Asset**.'),
  shot('m04-body-embed-menu.jpg', 'Embed → Asset adds a photo at the cursor.', { maxH: 420 }),
  p('The photo picker opens. Type part of the photo’s title in the search box and click the photo. (No photo yet? Click **Create new asset** to upload one here.)'),
  shot('m06-picker-create-new-asset.jpg', 'The photo picker. Click a photo to insert it.', { maxH: 520 }),
  p('The photo appears in the Body as a small card, and full width in the preview. Repeat for other photos.'),
  shot('m05-body-embedded-image.jpg', 'A photo inside the Body, full width in the post.'),
  step('Choose the Featured Image'),
  p('The **Featured Image** is the large photo at the top of the post and on its homepage card. Scroll to the **Featured Image** field, click **Add media → Add existing media**, and click your photo.'),
  shot('c12-featured-image-menu.jpg', 'Featured Image → Add media → Add existing media.', { maxH: 420 }),
  shot('c14-featured-image.jpg', 'The chosen photo shows in the field.', { maxH: 440 }),
  tip('Choose a landscape (wide) photo for the Featured Image. Homepage cards crop the photo to a wide strip, so faces near the top or bottom edge may be cut off — check the homepage card in Part D.'),
  step('Fill in the Author'),
  p('Type the name to show as “By …” under the title, e.g. `Holliston Pantry Shelf` or your own name.'),
  shot('c15-author.jpg', 'Author — the last field.', { maxH: 300 }),

  h2('Check the post'),
  step('Read it through in the preview'),
  p('Scroll through the preview from top to bottom and check:'),
  bullets([
    'Title, date and “By …” line are right.',
    'The Summary reads well on its own.',
    'Headings, lists and paragraphs look as intended.',
    'Every photo appears, the right way up.',
    'Links work — click them in the preview.',
  ]),
  step('Check the phone view'),
  p('Click the **mobile** icon above the preview (second from the left) to see the post as on a phone. Most visitors read on a phone. Click the first icon to go back.'),
  shot('c17-preview-mobile.jpg', 'Mobile view in Live Preview.'),

  // ══ 4 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 4: Part C — Publish the Post'),
  step('Make sure the photos are published'),
  p('All photos used in the post must be published (Part A). Photos uploaded from inside the post in Part B still need publishing: open each one from **Media** and click **Publish**.'),
  step('Publish the post'),
  p('Click the green **Publish** button at the top left of Live Preview (or in the sidebar of the normal editor).'),
  shot('c16-publish-button.jpg', 'Publish, at the top of the Live Preview editor.', { maxH: 260 }),
  p('The status becomes **Published**. The post now has its own page at `hollistonpantryshelf.org/news/[slug]` — but it is not yet in the homepage or news page lists. That is Part D.'),
  note('Fixing something after publishing: just change the field. The status becomes **Changed**; click **Publish changes** (or **Change status → Publish changes**) to put the correction live.'),

  // ══ 5 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 5: Part D — Add the Post to the News Lists'),
  lead('Two lists show news on the website: **Latest News** on the homepage and **News & Announcements** on /news. Add the new post to both and move it to the top. Both are done in Live Preview, so you see the list change as you work.'),
  important('Publish the post (Part C) before publishing a list. A list cannot show a post that is still a draft.'),

  h2('D1 — The homepage: Latest News'),
  step('Open the Latest News list'),
  p('Click **Content**, type `Latest News` in the search box, and open the entry **Latest News** (content type _Section - News List_).'),
  shot('c24-latest-news-entry.jpg', 'The Latest News entry. Its Posts field lists the posts in the order shown on the homepage.', { maxH: 500 }),
  step('Open Live Preview'),
  p('Click **Open Live Preview** in the sidebar. The list’s fields appear on the left and the homepage on the right. Scroll the preview down to **Latest News**.'),
  shot('c32-list-live-preview.jpg', 'Latest News in Live Preview, next to the homepage.'),
  step('Add the post to Posts'),
  p('On the left, scroll down to **Posts** and click **Add content**, then **Add existing content**.'),
  shot('c25-add-existing-menu.jpg', 'Posts → Add content → Add existing content.', { maxH: 420 }),
  step('Pick the new post'),
  p('In the window that opens, type part of the title (e.g. `November 2026`) in the search box. Click the post so it is selected, then click **Select entries** at the bottom right.'),
  shot('c26-picker-search.jpg', 'Search, click the post, then Select entries.'),
  step('Move it to the top'),
  p('The post is added at the **bottom** of the list. Click the **⋯** button on its card and choose **Move to top**. (You can also drag the card by the dotted handle on its left.)'),
  shot('c29-card-actions-menu.jpg', 'The ⋯ menu on a post’s card: Move to top.', { maxH: 420 }),
  shot('c27-posts-drag-handles.jpg', 'The new post should now be first in Posts. The dotted handle (outlined) is for dragging.', { maxH: 520 }),
  step('Check the homepage preview'),
  p('Look at the preview on the right: the new post should be the first of the three cards under **Latest News**. Check its photo, date, title and summary.'),
  tip('If the preview does not update, click the circular **refresh** icon above it.'),
  step('Publish the list'),
  p('Click **Publish** at the top left. The homepage now shows the new update.'),
  note('Only the first three posts show on the homepage. Older posts further down the list are harmless — they simply do not appear there. You do not need to remove them.'),

  h2('D2 — The news page: News & Announcements'),
  step('Open the News & Announcements list'),
  p('Click **Content**, search for `News & Announcements`, and open that entry (also a _Section - News List_).'),
  step('Open Live Preview and go to the news page'),
  p('Click **Open Live Preview**. The preview opens on the homepage; click **News & Events** in the preview’s menu to go to the news page.'),
  shot('c33-news-list-live-preview.jpg', 'News & Announcements in Live Preview, with the preview moved to /news.'),
  step('Add the post and move it to the top'),
  p('Exactly as in D1: **Posts → Add content → Add existing content**, search, click the post, **Select entries**, then **⋯ → Move to top**. Check that the preview shows it first.'),
  step('Publish the list'),
  p('Click **Publish** at the top left.'),
  important('Do not change **Display Style** or **Display Limit** in these lists: the homepage list must stay Grid and the news page list must stay List.'),

  // ══ 6 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 6: Part E — Check the Website'),
  lead('Finally, check the real website the way a visitor sees it. Use a private (incognito) browser window so you are not looking at an old copy, and allow a minute after publishing.'),

  step('Check the homepage'),
  p('Go to **hollistonpantryshelf.org** and scroll to **Latest News**. The new update should be the **first card**, with its photo, the right date, the title and the summary.'),
  shot('w01-home-latest-news.jpg', 'The homepage Latest News. The newest update is the first card (outlined).', { maxH: 380 }),
  step('Open the post'),
  p('Click **Read more** on the card. Check the address bar shows `/news/` followed by your slug, and read the post through once more: title, date, “By …”, summary, featured photo, body, photos and links. Click **← Back to Previous Page** to check it returns to the homepage.'),
  shot('w04-post-page.jpg', 'The published post on its own page.', { maxH: 620 }),
  step('Check the news page'),
  p('Click **News & Events** in the menu. The update should be the **first** item in the list. Open the **Filter by month** dropdown: the post’s month should be listed, and choosing it should show the post.'),
  shot('w02-news-page-top.jpg', 'The /news page — the new update first (outlined).', { maxH: 300 }),
  shot('w03-news-filter.jpg', 'The month filter on /news.', { maxH: 220 }),
  step('Check on a phone'),
  p('Open the homepage on your phone and scroll to Latest News. On a phone the cards stack, so the new update should be the first one you reach.'),
  shot('w06-mobile-latest-news.jpg', 'Latest News on a phone.', { width: 220, maxH: 600 }),
  step('Confirm in Contentful'),
  p('Open the post in Contentful. In the sidebar, **Links** should say **2 other entries link to this entry** and name **News & Announcements** and **Latest News**. If only one is listed, the post is missing from the other list.'),
  shot('c31-links-panel.jpg', 'The Links panel of a post that is in both lists.', { maxH: 300 }),

  h2('Final checklist'),
  table(['✓', 'Check'], [
    ['☐', 'Every photo has a Title and a Description, and is **Published**.'],
    ['☐', 'Title and slug include the month and year.'],
    ['☐', 'The post is **Published**.'],
    ['☐', 'Latest News: post added, moved to the top, list **Published**.'],
    ['☐', 'News & Announcements: post added, moved to the top, list **Published**.'],
    ['☐', 'Homepage: the update is the first card.'],
    ['☐', '/news: the update is first; the month filter finds it.'],
    ['☐', 'The post page reads well on a computer and on a phone.'],
    ['☐', 'The post’s Links panel names both lists.'],
  ], [700, 8300]),

  // ══ 7 ═════════════════════════════════════════════════════════════════════
  h1('Chapter 7: Troubleshooting'),
  table(['What you see', 'Likely cause', 'What to do'], [
    ['The update is not on the homepage.', 'Not in Latest News, not in the top three, or the list was not published.', 'Open Latest News: is the post first in Posts? Is the status Published (not Changed)? Fix and publish.'],
    ['The update is not on /news.', 'Not added to News & Announcements, or that list was not published.', 'Repeat D2.'],
    ['An older post shows before the new one.', 'The list follows the order of Posts, not the date.', 'In that list, use ⋯ → Move to top on the new post, then publish.'],
    ['“Page not found” at /news/[slug].', 'The post is not published, or the address has a typo.', 'Check the post’s status and compare the address with its Slug.'],
    ['A photo is missing.', 'The photo is still a draft.', 'Open it in Media and click Publish.'],
    ['The Summary shows ** or [ ] characters.', 'The Summary is plain text.', 'Remove the formatting characters.'],
    ['A change does not show on the website.', 'It was not published, or the browser shows an old copy.', 'Check the status says Published; wait a minute; reload in a private window.'],
    ['The post should come down.', '—', 'Remove it from both lists (⋯ → Remove) and publish them; then open the post and choose Change status → Unpublish.'],
  ], [2700, 3000, 3300]),
  tip('The **Content Editor Guide** describes every field of the News Post and News List in detail (Chapter 5).'),
];

K.build({
  title: 'Monthly Update Guide',
  subtitle: 'Publishing a monthly news post, step by step',
  edition: `Holliston Pantry Shelf Website · Updated ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`,
  body,
  docx: path.join(DOCS, 'monthly-update-guide.docx'),
  pdf: path.join(DOCS, 'Holliston Pantry Shelf - Monthly Update Guide.pdf'),
}).catch((e) => { console.error(e); process.exit(1); });
