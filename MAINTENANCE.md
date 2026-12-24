# Maintaining the site

This repository builds www.yihua-zhang.com with Jekyll, and Netlify serves the result. The blog at normaluhr.github.io is a separate project. Nothing in this repository changes it.

## Run the site on your computer

The site is tested with Ruby 3.4. On a Mac with Homebrew, run these commands once.

```sh
brew install ruby@3.4
export PATH="/opt/homebrew/opt/ruby@3.4/bin:$PATH"
bundle config set --local path vendor/bundle
bundle install
```

The `export` line is needed in every new terminal, so you may want to add it to your shell profile. Then start the local server and open http://127.0.0.1:4000.

```sh
bundle exec jekyll serve
```

The pages rebuild when you save a file. After a change to `_config.yml`, stop the server and start it again. To build the site without a server, run `bundle exec jekyll build`. The output goes to `_site/`.

## Where the content lives

| Content | File |
|---|---|
| English homepage intro | `index.md` |
| Chinese homepage intro | `zh/index.md` |
| Personal links | `_data/links.yml` |
| Photo on the homepage | `photo` in `_config.yml` |
| Featured articles | `_data/featured.yml` |
| English essay | `why-i-write/index.md` |
| Chinese essay | `zh/why-i-write/index.md` |
| Section titles and other interface text | `_data/i18n.yml` |
| Colors, fonts, sizes and spacing | the design tokens under `:root` in `assets/css/site.css` |
| Motion effects | the `effects` list in `_config.yml` |
| Redirects for addresses of the old site | `_redirects` |

## Change the intro

The intro is the body of `index.md` and `zh/index.md`. A blank line starts a new paragraph. The front matter of the same file holds `description`, which search engines and link previews show, and `series`, the sentence above the featured articles.

- Text between double asterisks, such as `**LLM post-training**`, is set a little heavier.
- Text between single asterisks is set in a quieter style, and the shimmer effect passes over it.
- The `&nbsp;` in `Seed&nbsp;2.0` keeps the name and the version number on one line.

## Change the photo

The photo at the top right of the homepage intro is `assets/img/vanishing_me.jpg`. The `photo` setting in `_config.yml` names the file and gives its width and height in pixels. To use another photo, put the file in `assets/img/`, then change `src`, `width` and `height` and restart the server. The page shows the photo at most 208 pixels wide, so a file about 420 pixels wide or larger looks sharp on high-resolution screens. To show no photo, delete the `photo` setting.

## Change the personal links

`_data/links.yml` lists the links under the intro, in the order the homepage shows them. The comments at the top of the file explain each field. The WeChat entry has `qr` in place of `url`. Its link shows the QR code image `assets/img/Wechat.jpg` over the page, so that visitors can scan it with WeChat. To change the QR code, replace that file with the new image and keep the file name.

## Change the visit counter

MapMyVisitors counts the visits to every page. The `visit_counter` setting in `_config.yml` holds the `id` of this site, which is the value after `d=` in the embed code that MapMyVisitors gives. The visitor statistics, with a map of where the visitors come from, are at https://mapmyvisitors.com/web/1ca71. Anyone who has that address can see them.

`_includes/visit-counter.html` loads the script of MapMyVisitors inside a hidden element. The script counts the visit, and the map that it draws stays hidden. The same file adds a note at the bottom of every page that says the site counts visits with MapMyVisitors, because the terms of MapMyVisitors ask the site to tell its visitors. The text of the note is `visit_note` in `_data/i18n.yml`. To stop counting, delete the `visit_counter` setting and restart the server. The note then disappears too. Commit 180842e has a version of the site that shows the map at the bottom of every page, in the colors of the site.

Each visit loads the script from mapmyvisitors.com, and that script loads jQuery from code.jquery.com, so both services receive the visitor's IP address. A browser with a tracker blocker may block the script. Such a visitor is not counted.

## Change the featured articles

`_data/featured.yml` lists the articles in the order the homepage shows them. The homepage shows the first seven entries, and `featured_count` in `_config.yml` sets that number. Each entry has four fields.

```yaml
- slug: grpo-dapo-gspo
  date: "2025-08-08"
  title_en: "From GRPO to DAPO and GSPO: What, Why and How"
  title_zh: "GRPO 的进化之路：从 GRPO 走向 DAPO 和 GSPO"
```

The titles are copied from the English and Chinese articles on the blog, so if you rename an article there, rename it here too. A Chinese title breaks only at punctuation and spaces where it can. If a Chinese title has a long run of characters without punctuation, put `\u200B` inside the double quotes at the place where the line may break, as the title of `vogel-im-kafig` does. Without it, such a run breaks wherever the line ends on a narrow phone. The links are built from the slug, for example `https://normaluhr.github.io/en/p/grpo-dapo-gspo/` and `https://normaluhr.github.io/zh/p/grpo-dapo-gspo/`. If an article lives at another address, add `url_en` and `url_zh` to its entry. The date appears as "Aug 2025" on the English page and as "2025.08" on the Chinese page.

To feature a new article, add its entry at the top of the file. The homepage then stops showing the entry that was last on it. You can keep that entry in the file or delete it.

## Change the essay

The essay is the Markdown body of `why-i-write/index.md` and `zh/why-i-write/index.md`.

- To set the first paragraph apart as an opening sentence in a larger size, put `{: .opening}` on the line right below it. To make that sentence italic, wrap it in asterisks.
- The last paragraph has extra space above it.
- The `title` in the front matter is also the heading of the last section of the homepage.
- The `summary` in the front matter is the excerpt on the homepage and the description for search engines.
- `ai_translation: true` in the front matter puts a note below the title that says the page was translated with AI and links to the same page in the other language. The text of the note is `ai_translation_note` and `original_label` in `_data/i18n.yml`.

The language switch links two pages whose paths differ only by the `/zh` prefix. A new page therefore needs two files, for example `notes/index.md` and `zh/notes/index.md`, each with `layout: page` and a `title`.

## Turn motion effects on or off

The `effects` list in `_config.yml` names the motion effects, and the comment above the list says what each one does. To turn an effect off, delete its name and restart the server. Visitors whose system asks for reduced motion see none of the effects, and every page still shows all of its content without JavaScript.

The effects are in the "Motion effects" part of `assets/css/site.css`, in `_includes/home-effects.js` and in `_includes/first-visit.js`. The homepage entrance plays only once in each browser tab. To see it again, open the homepage in a new tab.

## Rebuild the Chinese heading font

The Chinese name and the Chinese headings use Noto Serif SC. A full Chinese font is several megabytes, so `assets/fonts/noto-serif-sc-headings.woff2` holds only the characters these headings use. After you change the Chinese name, a Chinese section title or a Chinese page title, rebuild the file.

```sh
bundle exec jekyll build
python3 scripts/update-chinese-heading-font.py
```

The script downloads the file from Google Fonts and needs no extra packages. If you skip it, a new character is drawn with the system serif font, and the page still works.

All fonts in `assets/fonts/` are used under the SIL Open Font License. The license files are in the same folder.

## Old addresses

The previous site had pages for publications, news, projects, a CV and three blog posts. `_redirects` sends those addresses to Google Scholar, to the papers, to the blog or to the homepage. Only Netlify reads this file, so `jekyll serve` does not show the redirects.

The old files in `assets/` (PDFs, posters, photos and images) and `CV_Yihua_Zhang.pdf` are still published, so links to them from other sites keep working. Of these files, the pages use only `assets/img/vanishing_me.jpg`, the photo on the homepage, and `assets/img/Wechat.jpg`, the WeChat QR code.

## Deployment

The Netlify build settings are in the Netlify dashboard, because the repository has no `netlify.toml`. Use the build command `bundle exec jekyll build` and the publish directory `_site`.
