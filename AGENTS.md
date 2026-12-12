<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Cost math lives in src/lib/costs.ts with tests in src/test/costs.test.ts; UI only formats. Why: keeps pricing rules testable.
- Keep the decimal yield field as text while editing and parse it for calculation. Why: preserves a trailing comma during pt-BR keyboard entry.
- Calculator state, default tax rates and history use localStorage (no backend). Why: user asked for browser-only storage.
- Prerender only explicitly listed public routes; keep automatic discovery disabled. Why: browser-only state must never be captured into shared HTML.
- GitHub Pages builds use GITHUB_PAGES=true, a shared Vite/router base and dist/client; run scripts/prepare-pages.mjs before upload. Why: Pages cannot execute the server bundle and needs subdirectory-safe assets plus a generated fallback.
