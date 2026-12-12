# PROLAB (Stage 1)
Run: `npm install && npm run dev`. Deploy: push to GitHub, import in Vercel (no env vars needed yet).
## Working now
Next.js app; data-driven experiment pages (data/experiments.json); live calculators (lib/calc.ts); print/PDF via browser; viva practice; local progress.
## NOT built yet
3D simulations, salt analysis engine, games, charts/graphs, Supabase/auth/admin, global search, full question bank.
## IMPORTANT
Physics catalogue is from secondary summaries of the 2026-27 syllabus and is NOT verified against the official PDF. Chemistry catalogue not yet researched (only 1 titration). See data/pending.json.

## Stage 3
3D titration simulation (components/TitrationSim.tsx): hidden end point, acidify and warm steps, drop-by-drop addition, readings feed the table. Not yet built: meter bridge / optics sims, graphs. Not tested on devices.
