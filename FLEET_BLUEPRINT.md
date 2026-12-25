# YouTube Automation Fleet — Master Blueprint & System State

> **CRITICAL AGENT INSTRUCTION (ZERO-REGRESSION POLICY)**  
> **READ THIS FILE FIRST** before making any code modifications, channel additions, or deployments.  
> Every agent turn that introduces a new channel, code change, bugfix, or environment update **MUST append an entry to Section 6 (Chronological History & Changelog)** in this file. Never rely on in-context memory across conversation compaction cycles.

---

## 1. Production Architecture & Deployment URLs

| Component | Value | Notes |
| :--- | :--- | :--- |
| **Fleet Studio Production URL** | **`https://youtube-family-two.vercel.app/`** | Hosted on **Vercel** connected to `ayubkhokhar7733/youtube-family`. Never confuse with clipped mobile URLs. |
| **Local Fleet Dashboard Repo** | `d:\youtube-automation-flows\automation-family` | Upstream: `https://github.com/ayubkhokhar7733/youtube-family.git` |
| **Local Channels Directory** | `d:\youtube-automation-flows\` | Holds all individual channel repositories and pipelines. |
| **Google OAuth Redirect URI** | `http://localhost:8080/` | Standard callback for direct Google OAuth 2.0 exchange across all apps. |

---

## 2. Hard Architectural Rules & Guardrails

To prevent regressions, the following rules are **immutable** and must be respected on every edit:

### Rule 1: Always Read This Blueprint First
Before writing code or triggering workflows, inspect `FLEET_BLUEPRINT.md` to verify variable names, secrets, repository paths, and active channel parameters.

### Rule 2: Mandatory Syntax Compilation Check
Never commit or push a Python file without compiling it first:
```bash
python -m py_compile <path_to_file.py>
```
*A single typo or unmatched bracket (e.g. `]`) crashes the entire GitHub Actions runner at startup.*

### Rule 3: Safe Metadata Variable Referencing in `pipeline.py`
In `run_pipeline`, the extracted YouTube metadata dictionary is named `yt_data`. To prevent fatal `NameError: name 'yt_meta' is not defined` when no custom thumbnail file is provided, **always** write:
```python
yt_meta_info = locals().get("yt_data") or locals().get("yt_meta")
if not thumbnail_path and yt_meta_info and yt_meta_info.get("thumbnail_url"):
    ...
```

### Rule 4: Vercel 4.5 MB Payload Limit & 1.5 MB Audio Chunks
Vercel Serverless Functions enforce a strict **4.5 MB hard cap** on request bodies.
* In `app.js` and `public/app.js`:
  ```javascript
  const UPLOAD_CHUNK_SIZE = 1.5 * 1024 * 1024; // 1.5 MB raw = ~2.0 MB in Base64 (100% safe)
  ```
* NEVER raise `UPLOAD_CHUNK_SIZE` above 2.0 MB.
* The Python runner (`core/youtube_extractor.py`) automatically sorts and reassembles parts (`.part000`, `.part001`, ...) into full audio before transcription.

### Rule 5: Client-Side Canvas Image Compression (No Raw Image Uploads)
* **Thumbnails**: All thumbnails must be processed via `imageFileToJpegBase64()` onto a canvas scaled to YouTube standard **1280×720** at 88% JPEG quality (~200 KB).
* **Speaker Cutouts**: All PNG cutouts larger than 1.5 MB must be scaled down via `processCutoutToBase64()` to max **1200×1200** on a transparent canvas (~300 KB – 600 KB).
* Never upload raw camera/phone photos directly to `/api/upload`.

### Rule 6: YouTube Anti-Bot Bypass
GitHub Actions cloud runners (AWS us-east-1 / Azure datacenter IPs) are often blocked by YouTube when running `yt-dlp` directly.  
* Mitigation: Pre-stage/upload audio chunks from the dashboard into `data/incoming_audio/<video_id>_audio.mp3.part*`.
* `core/youtube_extractor.py` checks `data/incoming_audio/` first and bypasses YouTube downloading entirely.

### Rule 7: Non-Interactive Git & Safe Secret Handling
* Never hardcode unmasked OAuth Client Secrets or Tokens in public markdown files (triggers GitHub Push Protection `GH013`).
* Use `gh api` or `gh secret set` for remote operations to avoid Windows Git Credential Manager interactive modal freezes.

### Rule 8: Never Hardcode `scopes=` in `youtube_uploader.py` + Pre-Flight OAuth Check
* In `youtube_uploader.py`'s `get_youtube_client()`, **do not** pass `scopes=[...]` to `google.oauth2.credentials.Credentials(...)`. Uploader 2 OAuth tokens are issued with `youtube.upload` and `youtube.force-ssl` only; requesting bare `youtube` scope during refresh triggers `RefreshError: ('invalid_scope: Bad Request')`.
* Always verify `youtube_uploader.get_youtube_client()` at the start of `pipeline.py` before rendering so any auth error fails in seconds instead of after 1+ hour.

---

## 3. Google Cloud OAuth Uploader Apps

| App Name | Google Cloud Project | Client ID | Scope | Channels Assigned |
| :--- | :--- | :--- | :--- | :--- |
| **Uploader 1** | Fleet Original App | *(Stored in GCP Console)* | `youtube.upload`, `youtube.force-ssl` | Sabiduría Diaria, Mejora Día a Día, El Arte de la Psique 2.0, Mente Libre, Mente en Calma, Entre Fases, Esencia Femenina, Amor Propio y Paz |
| **Uploader 2** | `Youtube-auto` | `706811083131-m6og9jgfe4vuf56t4dhiac3fvgglrndt.apps.googleusercontent.com` | `youtube.upload`, `youtube.force-ssl` | **Sabiduría Estoica** (Hasaan Khokhar), **Sabiduría Femenina 2026** (Brother), **Despertar Emocional** (Ali Khan Ghaleja), **Mente Femenina** |

---

## 4. Master Channel & Member Directory

| Channel Name | Owner | Badge | Handle | Primary Speaker | Repository | OAuth App | Dashboard Username |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Sabiduría Diaria** | Ayub (Fleet Admin) | `FLAGSHIP` | `@sabiduriadiaria-g6p` | Dra. Nazareth Castellanos | `ayubkhokhar7733/youtube-motivational` | **App 1** | `admin` |
| **Sabiduría Estoica** | Hasaan Khokhar (Nephew) | `FAMILY` | `@SabiduriaEstoica-z1n` | Walter Riso | `ayubkhokhar7733/channel-sabiduria-estoica` | **App 2** | `hasaan` / `nephew` |
| **Sabiduría Femenina 2026** | Brother | `FAMILY` | `@SabiduriaFemenina2026` | Nilda Chiaraviglio | `ayubkhokhar7733/channel-sabiduria-femenina` | **App 2** | `brother` |
| **Despierta Tu Actitud** | Ali Khan Ghaleja | `FAMILY` | `@despiertatuactitud` | Víctor Küppers | `ayubkhokhar7733/channel-despierta-tu-actitud` | **App 1** | `ali` / `ali2026` |
| **Mente Femenina** | Family Member | `FAMILY` | `@MenteFemenina-p1y` (`UCoCU8HysMQH4E0sRFLvMIpQ`) | Nilda Chiaraviglio & Expertas | `ayubkhokhar7733/channel-mente-femenina` | **App 2** | `mente` |
| **Mejora Día a Día** | Zahid Khurshid | `FAMILY` | `@betterdaybyday0` | Dra. Nazareth Castellanos | `ayubkhokhar7733/channel-mejora-dia-a-dia` | **App 1** | `zahid` |
| **El Arte de la Psique 2.0** | Shafqat Chadiyo | `FAMILY` | `@elartedelapsique2.0` | Carl Jung | `ayubkhokhar7733/channel-el-arte-psique` | **App 1** | `shafqat` |
| **Mente Libre** | Jam Irshad | `FAMILY` | `@mentelibre2027` | Walter Riso | `ayubkhokhar7733/channel-mente-libre` | **App 1** | `irshad` |
| **Mente en Calma** | Zeeshan Mushir | `FRIEND` | `@MenteEnCalmaofficials` | Dra. Marian Rojas Estapé | `ayubkhokhar7733/channel-mente-en-calma` | **App 1** | `zeeshan` |
| **Entre Fases e Aprendizados** | Waqar Chandiyo | `FAMILY` | `@EntreFases-b9x` | Especialistas em Dev Pessoal | `ayubkhokhar7733/channel-entre-fases` | **App 1** | `waqar` / `entrefases` |
| **Esencia Femenina oficial** | Family Member | `FAMILY` | `@mrxEF804` | Nilda Chiaraviglio & Expertas | `ayubkhokhar7733/channel-esencia-femenina` | **App 1** | `esencia` |
| **Waqar Hussain 2** | Waqar Hussain 2 | `FAMILY` | `UC-0Ej6drNoe5H-VV687GsUg` | Nilda Chiaraviglio | `ayubkhokhar7733/channel-waqar-hussain-2` | **App 1** | `waqar2` / `waqar2026` |
| **Amir Chandiyo** | Amir Chandiyo | `FAMILY` | `UC8WgIibFswQ4x9tUs9UwEKg` | Walter Riso | `ayubkhokhar7733/channel-amir-chandiyo` | **App 1** | `amir` / `amir2026` |
| **Amor Sin Apego** | Ishaq Shaheen | `FAMILY` | `@amorsinapegooficial` | Walter Riso | `ayubkhokhar7733/channel-amor-sin-apego` | **App 1** | `ishaq` / `ishaq2026` |
| **Amor Propio y Paz** | Rashid Bukhari | `FAMILY` | `@AmorPropioyPaz-k8u` | Dra. Nazareth Castellanos | `ayubkhokhar7733/channel-amor-propio-paz` | **App 1** | `rashid` |

---

## 5. Required Repository Secrets (Standard 6-Secret Stack)

Every repurposing repository requires these secrets configured in GitHub Actions:
1. `YOUTUBE_CLIENT_ID` — Google OAuth Client ID for assigned app (App 1 or App 2).
2. `YOUTUBE_CLIENT_SECRET` — Google OAuth Client Secret for assigned app.
3. `YOUTUBE_REFRESH_TOKEN` — Permanent refresh token for the specific channel.
4. `GROQ_API_KEY` — Shared Groq key for Whisper transcription and metadata spinning.
5. `PEXELS_API_KEY` — Shared Pexels key for video clips and photos.
6. `PIXABAY_API_KEY` — Shared Pixabay key for fallback visuals.

---

## 6. Chronological History & Changelog

| Date | Category | Description | Status |
| :--- | :--- | :--- | :--- |
| **2026-11-19** | Architecture | Initialized Fleet Automation System and multi-channel dispatcher. | Completed |
| **2026-11-20** | Channels | Integrated Sabiduría Femenina and Esencia Femenina channels. | Completed |
| **2026-11-21** | Uploader | Configured Uploader 2 (`Youtube-auto`) for secondary family capacity. | Completed |
| **2026-11-22** | Automation | Solved YouTube runner anti-bot block by introducing `data/incoming_audio/` chunking. | Completed |
| **2026-11-22** | Channels | Published 3 full lectures (72m, 81m, 93m) for Brother channel (`Sabiduría Femenina 2026`). | Completed |
| **2026-11-22** | Channels | Added Hasaan Khokhar (`Sabiduría Estoica`), configured Walter Riso speaker cutout. | Completed |
| **2026-11-23** | Channels | Integrated Despertar Emocional (`@despertaremocionallec`) for Ali Khan Ghaleja on Uploader 2. | Completed |
| **2026-11-23** | Bugfix | **Fixed HTTP 413 on Vercel**: Reduced audio chunks from 3MB to 1.5MB; added automatic canvas downscaling for thumbnails (1280x720) and cutouts (1200x1200). | Fixed & Deployed |
| **2026-11-23** | Channels | Scaffolded and registered **Mente Femenina** (`@MenteFemenina-p1y`) on Uploader 2. | Configured |
| **2026-11-24** | Bugfix | **Fixed SyntaxError on Hasaan's Repo**: Removed duplicate bracket `]` at line 376 in `metadata_generator.py`. | Fixed & Deployed |
| **2026-11-24** | Bugfix | **Fixed NameError on Hasaan's Repo**: Fixed `yt_meta` -> `yt_data` in `pipeline.py` thumbnail enhancer across all 4 repos. | Fixed & Deployed |
| **2026-11-24** | Resilience | Added multi-model fallback (`llama-3.1-8b-instant`, `llama-3.3-70b-versatile`, `llama3-70b-8192`) in `metadata_generator.py`. | Fixed & Deployed |
| **2026-11-24** | Architecture | Established `FLEET_BLUEPRINT.md`, `GEMINI.md`, and `AGENTS.md` as mandatory pre-execution rules. | Active |
| **2026-11-24** | Bugfix | **Fixed `invalid_scope: Bad Request` across all 8 legacy repos**: Removed hardcoded `scopes=[...]` from `Credentials()` in `youtube_uploader.py` (`youtube-motivational`, `channel-sabiduria-estoica`, `channel-mejora-dia-a-dia`, `channel-el-arte-psique`, `channel-mente-libre`, `channel-mente-en-calma`, `channel-entre-fases`, `channel-nilda-inspira`) and added fail-fast OAuth pre-flight check to Hasaan's `pipeline.py`. | Fixed & Deployed |
| **2026-11-25** | Content | Staged and triggered Brother channel (`Sabiduría Femenina 2026`) video `XDkNKtx2IBQ` (83.6m, Nilda Chiaraviglio) with enhanced 1080p creator thumbnail and OAuth pre-flight check in `channel-sabiduria-femenina`. | Triggered |
| **2026-11-25** | Security | **Locked down `youtube-family` & added 1-video/day limit**: Made `ayubkhokhar7733/youtube-family` **Private**; stripped all plaintext passwords from client-side `app.js`/`public/app.js`; rotated `admin` password; added HMAC-SHA256 signed tokens in `api/login.js`; enforced 1-video/day limit for non-admin users in `api/trigger.js` (Admin unlimited). | Deployed |
| **2026-11-26** | OAuth & Auth | **Authorized Mente Femenina (`@mentefemenina-p1y`)**: Exchanged OAuth code, verified Channel ID `UCoCU8HysMQH4E0sRFLvMIpQ`, injected `YOUTUBE_REFRESH_TOKEN` on `ayubkhokhar7733/channel-mente-femenina`, added pre-flight OAuth validation to `pipeline.py`, and updated channel directory. | Verified & Active |
| **2026-11-27** | Content | **Triggered Brother Video `HuXHxJ42SU8`**: Staged 24 audio chunks (~70.5MB, 77m), 1080p enhanced thumbnail, and launched `repurpose.yml` workflow on `channel-sabiduria-femenina` (Run `45886287158`). | Running |
| **2026-11-28** | Optimization | **Brother Channel SEO & Thumbnail Overhaul**: Cleansed all legacy "Hábitos de Acero" / "Mario Alonso Puig" tags & descriptions from `metadata_generator.py`; aligned 100% with feminine psychology (Nilda Chiaraviglio); upgraded `pipeline.py` to prioritize high-contrast studio composite thumbnails (Montserrat-ExtraBold + Nilda cutout + Authority badge); kept Shorts private as instructed. | Fixed & Deployed |
| **2026-11-28** | Fleet Maintenance | **Fleet-Wide Metadata & Description Cleansing (All Repos Except Admin)**: Audited and cleansed `metadata_generator.py` across all family/friend channels (`channel-sabiduria-estoica`, `channel-mente-femenina`, `channel-esencia-femenina`, `channel-espacio-femenino`, `channel-nilda-inspira`, `channel-mente-en-calma`, `channel-amor-propio-paz`, `channel-mente-libre`); eradicated all legacy "Hábitos de Acero" / "Mario Alonso Puig" tags & prompts; customized each repo with its distinct channel branding, hashtags, speaker quotes, and niche SEO tags. Admin repo `youtube-motivational` left strictly untouched. | Cleansed & Deployed |
| **2026-11-29** | Content | **Triggered Brother Video `ZDIBhIOPlGA`**: Staged 27 audio chunks (~79MB, 86.4m), 1080p enhanced thumbnail, and launched `repurpose.yml` workflow on `channel-sabiduria-femenina` (Run `46186043780`) with cleansed feminine SEO and high-CTR thumbnail engine. | Completed (Success) |
| **2026-11-29** | Content | **Triggered Brother Video `ei4AR3q1wH4`**: Staged 26 audio chunks (~77.2MB, 84.3m, Nilda Chiaraviglio), 1080p enhanced thumbnail, and launched `repurpose.yml` workflow on `channel-sabiduria-femenina` (Run `46223286918`) with cleansed feminine SEO and high-CTR thumbnail engine. | Completed (Success) |
| **2026-11-29** | Content | **Triggered Brother Video `6Ce0o4t-ReE`**: Staged 24 audio chunks (~71MB, 77.5m, Nilda Chiaraviglio), 1080p enhanced thumbnail in commit `187dbdf`, and launched `repurpose.yml` workflow on `channel-sabiduria-femenina` (Run `46230563599`) immediately after `ei4AR3q1wH4` completed. | Completed (Success) |
| **2026-12-01** | Bugfix | **Fixed Duplicate "APRENDE A SOLTAR" Thumbnails & Descriptions on Brother Channel**: Replaced hardcoded `"APRENDE A SOLTAR"` fallback hook and static boilerplate description in `channel-sabiduria-femenina/metadata_generator.py` (commit `443433b`) with `_derive_thumbnail_hook()` and topic-specific descriptions. | Fixed & Deployed |
| **2026-12-01** | Ops | **Updated 3 Scheduled Videos on Brother Channel**: Added `update_scheduled_videos.py` & `update_scheduled.yml` (commit `0c30e3c`) and launched Run `46600367618` to push unique 1080p thumbnails and topic-specific descriptions to YouTube with a 1-minute gap between each video. | Completed (Success) |
| **2026-12-07** | Content | **Triggered Brother Video `V_IqOvTpdfg`**: Staged 11 audio chunks (~31.4MB, 34.3m, Nazareth Castellanos) and 1080p enhanced thumbnail in commit `7feda08`, and launched `repurpose.yml` workflow on `channel-sabiduria-femenina` (Run `47862587352`). | Running |
| **2026-12-15** | Fleet Maintenance | **Pruned Inactive Channels (3-Day Activity Audit)**: Removed 8 inactive channels (`entre_fases`, `mejora_dia_a_dia`, `el_arte_psique`, `mente_libre`, `mente_en_calma`, `sabiduria_femenina`, `amor_propio_paz`, `mente_femenina`) from `channels.json`, `users.json`, and `api/users.js`. Remaining: **2 channels on App 1** (`Sabiduría Diaria`, `Esencia Femenina oficial`) and **2 channels on App 2** (`Sabiduría Estoica`, `Despertar Emocional`). | Completed |
| **2026-12-16** | Channels | **Registered & Authorized Waqar Hussain 2 (`UC-0Ej6drNoe5H-VV687GsUg`)**: Added `waqar_hussain_2` & user `waqar2` to dashboard (`channels.json`, `users.json`, `api/users.js`), created private repo `ayubkhokhar7733/channel-waqar-hussain-2`, exchanged OAuth code on **App 1**, and injected `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, and `YOUTUBE_REFRESH_TOKEN`. | Verified & Active |
| **2026-12-17** | Channels | **Restored Entre Fases e Aprendizados (`entre_fases`)**: Re-added Waqar Chandiyo (`waqar` / `fases2026`, `@EntreFases-b9x`, `ayubkhokhar7733/channel-entre-fases`) to `channels.json`, `users.json`, and `api/users.js`. | Active |
| **2026-12-19** | Content | **Triggered Waqar 1 Video `AOSKhAwD8us`**: Staged 3 audio chunks (~8.3MB, 9.1m, Walter Riso) and 1080p enhanced thumbnail in commit `2736bc9`, and launched `repurpose.yml` workflow on `channel-entre-fases` (Run `50393080323`). | Completed (Success) |
| **2026-12-19** | Channels | **Registered & Authorized Amir Chandiyo (`UC8WgIibFswQ4x9tUs9UwEKg`)**: Added `amir_chandiyo` & user `amir` (`amir2026`) to `channels.json`, `users.json`, `api/users.js`, created private repo `ayubkhokhar7733/channel-amir-chandiyo` (`322bbd7`), exchanged OAuth on **App 1**, and injected all 6 secrets. | Verified & Active |
| **2026-12-21** | Channels | **Replaced Ali's Channel (`espacio_femenino` -> `despierta_tu_actitud`)**: Removed `Despertar Emocional` (`@despertaremocionallec`), registered **Despierta Tu Actitud** (`@despiertatuactitud`, `ali` / `ali2026`, `FAMILY`), created private repo `ayubkhokhar7733/channel-despierta-tu-actitud` (`0422f9c`), exchanged OAuth on **App 1**, and injected all 6 secrets. | Verified & Active |
| **2026-12-21** | Bugfix | **Pushed Pipeline & `repurpose.yml` to `channel-waqar-hussain-2`**: Added the missing cloud repurposing pipeline and `.github/workflows/repurpose.yml` (commit `82d5fda`) while preserving Waqar's uploaded audio/thumbnail/cutout assets. | Fixed & Deployed |
| **2026-12-22** | Bugfix | **Fixed Masked `/api/trigger` Error Messages in `public/app.js`**: Stopped `triggerWorkflow()` from swallowing real HTTP errors (like `429 Daily limit reached`, `401/403`, `404`, `500`) and replacing them with `"Unable to trigger workflow. Please check server connection."`. Verified Vercel `/api/trigger` and `/api/runs` are healthy across active repos. | Fixed & Deployed |
| **2026-12-22** | Automation | **Created Ali Ghaleja (`Despierta Tu Actitud`) Daily Queue & Cron**: Saved 6 queued YouTube URLs (`cziyT2_s_ZA`, `N4AP1TqD-TQ`, `73rp2FXLn_M`, `RFKFOBQLHss`, `G-1ibk4zbk4`, `Mt8YzPv-Gek`) in `ali_queue.json` and scheduled a daily cron job to push 1 video/day (up to 2-3 if other uploaders are idle) to `channel-despierta-tu-actitud`. | Active |
| **2026-12-24** | Channels | **Registered & Authorized Ishaq Shaheen (`Amor Sin Apego` / `@amorsinapegooficial`)**: Added `amor_sin_apego` & user `ishaq` (`ishaq2026`) to `channels.json`, `users.json`, `api/users.js`, created private repo `ayubkhokhar7733/channel-amor-sin-apego` (`4d5e4b6`), exchanged OAuth on **App 1**, and injected all 6 secrets. | Verified & Active |
| **2026-12-24** | Bugfix | **Fixed Ali Ghaleja (`Despierta Tu Actitud`) Speaker Name**: Changed speaker from `Nilda Chiaraviglio` to `Víctor Küppers` in `channels.json`, `ali_queue.json`, and `FLEET_BLUEPRINT.md`. | Fixed |
| **2026-12-24** | Content | **Triggered Ishaq Shaheen (`Amor Sin Apego`) Video `f3YgDBC9L-w`**: Saved permanent Walter Riso cutout, switched schedule to daily (`24h`), staged 9 audio chunks (~24.4MB, 26.7m) + 1080p thumbnail (`b4fd1ea`), and launched Run `51595709887` scheduled for `2026-12-24T16:00:00Z` (9:00 PM PKT). | Completed (Re-run `51630454259` Success) |
| **2026-12-25** | Automation | **Created Ishaq Shaheen (`Amor Sin Apego`) Daily Queue & Cron**: Scraped 6 Walter Riso URLs into `ishaq_queue.json` (`Zmb2X4yMGWI`, `bMZrCC5B7UY`, `Cf9hb1plWLg`, `Nn8IlTR2ins`, `ZnB4ye3hx0Y`, `CSpMUPmrPFA`), triggered `Zmb2X4yMGWI` (Run `51808775045`) scheduled for `2026-12-26T16:00:00Z`, and enabled daily cron to push 1 video/day. | Active |




