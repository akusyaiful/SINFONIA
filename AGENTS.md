<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


# Skills

You have access to specialized skills for completing complex tasks.

| Skill | Description | Command |
|-------|-------------|---------|
| create-statusline | Build and enable a custom MCP statusline for the Codex CLI. Use when someone wants a provider that displays information in the terminal footer. | `skillkit read create-statusline` |
| imagegen | Generate or edit raster images when the task benefits from AI-created bitmap visuals such as photos, illustrations, textures, sprites, mockups, or transparent-background cutouts. Use when Codex should create a brand-new image, transform an existing image, or derive visual variants from references, and the output should be a bitmap asset rather than repo-native code or vector. Do not use when the task is better handled by editing existing SVG/vector/code-native assets, extending an established icon or logo system, or building the visual directly in HTML/CSS/canvas. | `skillkit read imagegen` |
| openai-docs | API first-timers, Codex/Work Q&A. If the user already has an OpenAI API integration, skip this skill for API questions and use the developer docs. Read this skill before answering how Codex or ChatGPT Work behaves, where to find a feature, or how to configure or troubleshoot this app or coding agent. This includes conversation history, model and cache behavior, instruction precedence, permissions, and tool availability. Use for API onboarding only when the user is connecting to the OpenAI API for the first time. Skip action requests, such as scheduling an automation, and tasks fully answered by supplied text or data. | `skillkit read openai-docs` |
| review-agent | Perform a read-only, defect-first review of a specified code change and return every actionable finding. Use when another agent delegates review of uncommitted changes, a base-branch diff, a commit, or custom review instructions. | `skillkit read review-agent` |
| skill-creator | Create or update a Codex skill with appropriately scoped instructions and any needed supporting resources. | `skillkit read skill-creator` |
| skill-installer | Install Codex skills into $CODEX_HOME/skills from a curated list or a GitHub repo path. Use when a user asks to list installable skills, install a curated skill, or install a skill from another repo (including private repos). | `skillkit read skill-installer` |

## Usage

When a task matches a skill's capability, run the command to load detailed instructions:

```bash
skillkit read <skill-name>
```

Skills are loaded on-demand to keep context clean. Only load skills when relevant to the current task.


# Skills

You have access to specialized skills for completing complex tasks.

| Skill | Description | Command |
|-------|-------------|---------|
| create-statusline | Build and enable a custom MCP statusline for the Codex CLI. Use when someone wants a provider that displays information in the terminal footer. | `skillkit read create-statusline` |
| imagegen | Generate or edit raster images when the task benefits from AI-created bitmap visuals such as photos, illustrations, textures, sprites, mockups, or transparent-background cutouts. Use when Codex should create a brand-new image, transform an existing image, or derive visual variants from references, and the output should be a bitmap asset rather than repo-native code or vector. Do not use when the task is better handled by editing existing SVG/vector/code-native assets, extending an established icon or logo system, or building the visual directly in HTML/CSS/canvas. | `skillkit read imagegen` |
| openai-docs | API first-timers, Codex/Work Q&A. If the user already has an OpenAI API integration, skip this skill for API questions and use the developer docs. Read this skill before answering how Codex or ChatGPT Work behaves, where to find a feature, or how to configure or troubleshoot this app or coding agent. This includes conversation history, model and cache behavior, instruction precedence, permissions, and tool availability. Use for API onboarding only when the user is connecting to the OpenAI API for the first time. Skip action requests, such as scheduling an automation, and tasks fully answered by supplied text or data. | `skillkit read openai-docs` |
| review-agent | Perform a read-only, defect-first review of a specified code change and return every actionable finding. Use when another agent delegates review of uncommitted changes, a base-branch diff, a commit, or custom review instructions. | `skillkit read review-agent` |
| skill-creator | Create or update a Codex skill with appropriately scoped instructions and any needed supporting resources. | `skillkit read skill-creator` |
| skill-installer | Install Codex skills into $CODEX_HOME/skills from a curated list or a GitHub repo path. Use when a user asks to list installable skills, install a curated skill, or install a skill from another repo (including private repos). | `skillkit read skill-installer` |

## Usage

When a task matches a skill's capability, run the command to load detailed instructions:

```bash
skillkit read <skill-name>
```

Skills are loaded on-demand to keep context clean. Only load skills when relevant to the current task.

## Agent Skills Usage

Use installed skills when relevant to the current task.

- New feature analysis: brainstorming
- Implementation planning: writing-plans
- Plan execution: executing-plans
- UI development: frontend-design
- React optimization: vercel-react-best-practices
- UI/UX audit: web-design-guidelines
- API development: api-design-principles
- Database development: supabase-postgres-best-practices
- Supabase integration: supabase
- Security audit: security-best-practices
- Debugging: systematic-debugging
- Testing: test-driven-development
- Browser testing: playwright
- Code review: requesting-code-review
- Final validation: verification-before-completion

Rules:
- Select only skills relevant to the current task.
- Preserve existing architecture and coding conventions.
- Reuse existing components whenever possible.
- Do not install dependencies without approval.
- Do not create Git worktrees without approval.
- Do not commit or push without explicit permission.
- Report which skills were used.
- Verify changes before declaring completion.

## Panduan kontribusi SINfonia

- Baca PROGRESS.md dan periksa kode pada branch aktif. Bedakan data contoh, implementasi lokal, dan hasil pengujian pada Supabase.
- Gunakan Next.js App Router, TypeScript strict, token app/globals.css serta komponen layout dan form yang tersedia. Gunakan bahasa Indonesia untuk pesan pengguna.
- Periksa pemetaan lib/auth/redirect.ts, proxy.ts dan keberadaan halaman saat menambah role atau menu. Proxy mengecualikan API. Lindungi setiap operasi server dengan requireRole dan verifikasi akses terhadap data yang diminta.
- Gunakan client sesi jika memungkinkan. Batasi createAdminClient pada server setelah otorisasi. Jangan mencatat kredensial, token, atau data pribadi siswa dalam log, fixture, dan dokumentasi.
- Ikuti format lib/http/errors.ts dan pola route guru. Dokumentasikan perubahan kontrak sebelum integrasi antarmodul. Gunakan zona Asia/Jakarta untuk periode sekolah.
- Periksa skema, relasi, constraint dan RLS sebelum mengubah data. Pertahankan riwayat kelas dan nilai. Jangan menjalankan seed demo di database bersama tanpa memastikan target yang dituju.
- Pisahkan pekerjaan per modul. Koordinasikan perubahan menu, autentikasi, tipe bersama dan migrasi. Catat jalur halaman, API, tes yang dijalankan, dan kendala di PROGRESS.md.
- Jalankan tes terkait, npm run lint dan npm run build saat dependensi tersedia. Uji akun yang diizinkan dan ditolak, kondisi kosong, kegagalan API, serta tampilan ponsel.
