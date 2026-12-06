# Deployment and launch

## Hosting platforms (all must use HTTPS)

| Platform | Used for | HTTPS |
|---|---|---|
| InfinityFree (free plan) | the website: static files, PHP 8 contact endpoint, MySQL database | yes, certificate issued in the InfinityFree panel |
| GitHub | source code, documents, release tag | yes |
| GitHub (`xlebur/homehub`, `xlebur/ticket-bot`) | public code of the two software projects linked from the site | yes |

## Public URL

https://omar-urazakov.site.je

## Release tag

`v1.0` on `main` in https://github.com/xlebur/tsis01-24B032086

## Launch date

2026-12-06

## Screenshots

Taken from the live site with Playwright on 2026-12-06 (desktop 1440×900, mobile Pixel 7):

| | kk | ru | en |
|---|---|---|---|
| Desktop | [deploy-desktop-kk.png](evidence/deploy-desktop-kk.png) | [deploy-desktop-ru.png](evidence/deploy-desktop-ru.png) | [deploy-desktop-en.png](evidence/deploy-desktop-en.png) |
| Mobile | [deploy-mobile-kk.png](evidence/deploy-mobile-kk.png) | [deploy-mobile-ru.png](evidence/deploy-mobile-ru.png) | [deploy-mobile-en.png](evidence/deploy-mobile-en.png) |

## How it was deployed

1. `release-src.zip` was built from the files tracked under `src/` (without `api/config.php`) and uploaded to
   `htdocs` through the InfinityFree file manager.
2. A MySQL database was created in the InfinityFree panel and `api/schema.sql` was run in phpMyAdmin.
3. `htdocs/api/config.php` was created on the server from `api/config.example.php`; it is not in the repository.
4. Omar sent a test message through the live form.

## Checks on hosted site

| Check | Result (2026-12-06) |
|---|---|
| `npm run test:live` (Chromium) | 68 passed, 12 skipped (form tests that would store rows) |
| New version is live | title "Omar Urazakov — …", 6 3D works, 2 projects, particle cloud `data-state="animated"` |
| `/api/config.php`, `/api/lib.php`, `/api/schema.sql`, `/api/config.example.php` | 403 (InfinityFree error page), no source served |
| `/.htaccess` | connection closed by the host, not served |
| `/api/contact.php` with GET | 405 JSON, so PHP runs |
| `/nope` | 404 with the site's own 404 page |
| Media | `/media/cookie-milk.webm` served as `video/webm` |
| Security headers | CSP `default-src 'self'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy` |
| Project links | github.com/xlebur/homehub and github.com/xlebur/ticket-bot answer 200 over HTTPS |

## Hosting limitations

- **No HSTS header:** the free plan does not send `Strict-Transport-Security`, so a first visit typed as `http://`
  is redirected rather than refused.
- **Bot protection:** InfinityFree answers the first request with a JavaScript cookie check (`__test` cookie,
  `?i=1`). Plain `curl` gets an empty reply; real browsers pass. This is why the privacy section mentions a technical
  cookie set by the host.
- **Error pages:** 403 responses redirect to `errors.infinityfree.net` instead of a local page.
- **No server logs or cron** on the free plan; `error_log` output from `contact.php` is not visible to the owner.
- **Resource limits:** daily hits and CPU limits apply; the site is static apart from the form, and media are
  compressed (largest file under 1 MB) and loaded only when near the screen.
- **No SSH/Git deploy:** updates are uploaded by hand; the release archive is rebuilt from git so the server matches
  a commit.
