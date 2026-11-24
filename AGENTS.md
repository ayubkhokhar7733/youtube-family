# Antigravity Agent Rules — YouTube Fleet System

## MANDATORY PRE-FLIGHT CHECK (ZERO MEMORY LOSS POLICY)
1. **Always Read `FLEET_BLUEPRINT.md` First**: Before making any code modifications, channel additions, or triggering workflows, inspect `FLEET_BLUEPRINT.md` for exact URLs, credentials, variable names, and repository paths.
2. **Production Dashboard URL**: The live dashboard URL is **`https://youtube-family-two.vercel.app/`**. Never invent or guess URLs.
3. **Mandatory Syntax Verification**: Before committing or pushing ANY Python file, run:
   ```bash
   python -m py_compile <path_to_file.py>
   ```
   Do not commit if any error is reported.
4. **Safe Metadata Reference**: In `pipeline.py`, the ingestion dictionary is named `yt_data`. Always use:
   ```python
   yt_meta_info = locals().get("yt_data") or locals().get("yt_meta")
   ```
5. **Vercel Payload Ceiling (HTTP 413 Prevention)**: 
   * `UPLOAD_CHUNK_SIZE = 1.5 * 1024 * 1024` (1.5 MB raw max).
   * All thumbnails must be compressed to 1280×720 on canvas.
   * All speaker cutouts must be scaled to max 1200×1200 on canvas.
6. **Log All Changes in Blueprint**: Every turn that introduces a new channel, code change, bugfix, or environment update **MUST append an entry to Section 6 of `FLEET_BLUEPRINT.md`**.
