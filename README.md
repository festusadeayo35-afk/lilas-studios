# LILAS — creative studio site

This version removes the fictional/sample project cards and prepares a live archive fed by Pinterest and Instagram, with Behance project links added through official project embeds/URLs.

## Deploy
1. Upload the contents of this folder to the GitHub repository connected to Netlify (or redeploy the folder manually).
2. Netlify should detect `netlify.toml` and deploy the function at `/.netlify/functions/portfolio-feed`.
3. In Netlify: Site configuration → Environment variables, add the credentials below. Then trigger a fresh deploy.

## Pinterest
- Create/register a Pinterest developer app and obtain API access.
- Authorize the account that owns `FestusAdeayoAdebisi` with the minimum read scopes `pins:read` (and `boards:read` if later reading board metadata).
- Add the resulting access token as `PINTEREST_ACCESS_TOKEN`. Pinterest API access and a current token are required.

## Instagram
- The Instagram account must be a Professional account (Creator or Business) for the Instagram API with Facebook Login.
- Connect it to a Facebook Page, create/configure a Meta app, and obtain a token with the required Instagram media read permissions.
- Add the account's numeric Instagram Professional Account ID as `INSTAGRAM_USER_ID` and token as `INSTAGRAM_ACCESS_TOKEN`.
- Set `META_GRAPH_VERSION` to a currently supported Graph API version if Meta has advanced it.

## Behance
Behance public projects can be embedded using the official Share → Embed option on each project. Copy the iframe `src` value from each project’s Share → Embed code and add those URLs to `BEHANCE_EMBED_URLS`, comma-separated. The site renders these as embeds. A profile URL alone is not an embeddable project feed. The profile link is already present in the site footer/archive.

## Important
- Never put API tokens in `script.js`, HTML, or a public GitHub repository. Keep them in Netlify Environment Variables.
- The gallery stays empty rather than showing invented work until the feeds are authorized.
- The feed function currently reads the latest 50 Pinterest Pins and Instagram media items per request. For a larger archive, add pagination and scheduled caching later.
