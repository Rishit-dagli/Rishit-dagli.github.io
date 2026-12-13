# Low-Rank Opinions

Run `bundle install` and `bundle exec jekyll serve` for a local preview.

## Building the site and article PDFs

Install the PDF renderer once with Node.js 22 and npm.

```sh
cd _tools
npm ci
npx playwright install chromium --only-shell
cd ..
```

After adding or editing posts, run the full build from the repository root.

```sh
npm --prefix _tools run build
```

The build renders the published posts with Jekyll, typesets their math in Chromium,
and writes the PDFs to `assets/post-pdfs/`. A final Jekyll pass puts the site and
its download links in `_site/`. Print layout lives in `assets/css/post-print.css`.

GitHub Pages runs Jekyll directly from the branch. Include the generated PDFs with
the post changes when committing. A plain `jekyll serve` previews the existing
downloads without regenerating them.
