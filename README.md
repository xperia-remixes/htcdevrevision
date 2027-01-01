<p align="center">
  <img src="revision-banner.png" alt="HTCdev Revision — HTCdev logo with a glossy Frutiger Aero Revision title" width="100%">
</p>

<h1 align="center">HTCdev Revision</h1>

<p align="center">
  A static archive of <strong>HTCdev</strong> (<code>www.htcdev.com</code>), the former HTC developer portal,<br>
  which shut down on <strong>December 31, 2026</strong>.
</p>

<p align="center">
  <a href="https://xperia-remixes.github.io/htcdevrevision/"><strong>Open the live archive on GitHub Pages</strong></a>
</p>

<p align="center">
  <a href="https://xperia-remixes.github.io/htcdevrevision/">Live site</a> ·
  <a href="#what-is-in-this-repository">What is here</a> ·
  <a href="#what-does-not-work">What does not work</a> ·
  <a href="#copyright-and-disclaimer">Copyright</a>
</p>

---

## About this archive

This repository is a preservation copy of the HTCdev website. It holds the pages, images, stylesheets, scripts, API reference documentation, and forms that we could copy before the site closed. The copy was made on December 31, 2026, the site's last day.

It is an **unofficial fan archive for historical and educational purposes only**. It is not affiliated with, endorsed by, or sponsored by HTC Corporation. See [Copyright and disclaimer](#copyright-and-disclaimer).

## What is in this repository

- **254 HTML pages** and **483 mirrored site files** (about **36 MB**), including:
  - the home page, About, Developer Center, Resources, Events, Terms, My Apps, and Register pages;
  - Bootloader unlock pages and instructions;
  - Dev Center pages, downloads list, OpenSense SDK pages, and Android API reference docs;
  - all saved CSS, JavaScript, images, sprites, and local downloadable files.
- Saved copies of the site's forms (login bar, login form, password reset form, downloads filter, registration form, supported devices form, and legal terms form). They can be viewed, but they do not submit. See [What does not work](#what-does-not-work).
- A `tools/` folder with the Wget mirror log and a helper script for the large kernel source tarballs.
- GitHub Pages files: `index.html` is the entry page and `.nojekyll` keeps GitHub from processing the site with Jekyll.

Local links and form actions inside the saved pages use relative paths so that they work in this copy. The original site used server-rendered HTML, so the pages do not need a server to show their content.

### Run it locally

Open `index.html` in a browser. You can also serve the folder locally:

```bash
python -m http.server 8000
```

Then open `http://127.0.0.1:8000/`.

## What does not work

**GitHub Pages is a static host. It cannot run a server. All server-side features of the original site are broken in this archive.**

Saved forms can be viewed, but their actions now point to local files, so no form data is sent to HTC. The following features do **not** work here:

- **Login, registration, logout, and password reset.** Account creation and account pages need HTC's old backend, which no longer exists. Forms show the saved markup only.
- **Bootloader unlock and legal agreement flows.** Buttons that submit a form (POST requests) do nothing. The unlock instructions and disclaimer pages are saved, but the real process cannot run.
- **Device support checks, downloads filter submission, and other forms.** They can be viewed, but submitting them does not work.
- **Search and other dynamic features.** Anything that needed PHP, a database, or a live session is unavailable.
- **Kernel source downloads from HTC's file server.** The download buttons on the Downloads page point to `dl4.htc.com`. That server is external and may stop working at any time. The 13 large kernel source tarballs (about **33 GB** total) are **not hosted in this repository** because GitHub blocks files over 100 MB and limits repository and Pages size. You can try to fetch them with:
  ```bash
  bash tools/download-htc-kernel-sources.sh
  ```
  By default, the script saves files under `kernels/RomCode/Source_and_Binaries/`, which is ignored by Git. To save them somewhere else, pass a folder: `bash tools/download-htc-kernel-sources.sh /path/to/folder`.
- **One listed kernel tarball is missing.** `ocluhljapan-4.4.192-perf+.tar.gz` was already unavailable before the site closed: HTC's server redirects it to `www.htc.com`.
- **Many API reference links are dead.** The API reference docs contain about **5,400 links** (73 unique URLs) that point to pages which were not captured before the shutdown. Most point to the API levels guide (`api-levels.html`), and the rest point to missing package and class pages, `android/null` entries, and a few guide pages. These links still use `https://www.htcdev.com/...` and do not work. All other local links and form actions in the archive use relative paths.
- **Login-only pages** (for example, some `bootloader/unlock-instructions/` pages) show the saved "Please Log In" page because the original required an account.

## Copyright and disclaimer

- **All original content on HTCdev belongs to HTC Corporation and its respective owners.** This includes the HTC and HTCdev names, logos, trademarks, text, images, source code, documentation, and other materials. Copyright © HTC Corporation. All rights reserved.
- This repository is **not** offering these materials under an open-source license, and it claims **no ownership** over HTC's work or anyone else's work.
- The archive is provided **for preservation, historical, and educational purposes only**, with no commercial use or profit intended.
- This project is **not affiliated with, endorsed by, or sponsored by HTC Corporation**. All trademarks belong to their owners.
- The copy is provided **"as is"**, without warranty of any kind. Some pages, links, styles, scripts, or files may be incomplete or may not work.
- If you are a copyright or trademark owner and want material removed, please open an issue in this repository or contact the repository owner, and it will be removed promptly.

## Credits

- Original site and content: **HTC Corporation**.
- Mirroring, cleanup, and static archive: **xperia-remixes** and contributors.
- The original website was copied with Wget and completed with manual fixes for orphan pages, missing assets, and offline links. See `tools/wget-mirror.log` for the original crawl log.
