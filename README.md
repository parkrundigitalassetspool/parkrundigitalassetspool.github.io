# parkrun digital assets pool

Static GitHub Pages profile website for `parkrundigitalassetspool`.

## Publish on GitHub Pages

1. Create a repository named `parkrundigitalassetspool.github.io` under the GitHub username `parkrundigitalassetspool`.
2. Upload the contents of this folder and push to the `main` branch.
3. In **Settings → Pages**, select **GitHub Actions** as the source.

The Pages workflow refreshes Inspiration from the public Google Sheet and deploys the site on pushes to `main`, once daily at 04:17 UTC, or when manually triggered. Scheduled runs can be delayed; GitHub also disables scheduled workflows in inactive public repositories after 60 days. The workflow deploys a generated artifact without committing sheet data.

Each sheet row needs a description and a Canva link. The channel, format, and creator columns are optional. Canva designs must permit public embedding for previews; rows whose Canva preview metadata is unavailable remain linked with a placeholder. If the sheet cannot be read or a row is invalid, the update fails instead of deploying incomplete data.

For a local preview on Windows, run `node scripts\update-inspiration.mjs` to refresh `inspiration-data.js`, then open `index.html`. The page itself remains plain HTML/CSS/JavaScript.

The personal GitHub Pages URL will be: `https://parkrundigitalassetspool.github.io/`
