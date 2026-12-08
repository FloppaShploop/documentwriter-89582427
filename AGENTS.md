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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Preserve the target TanStack and Vite package pins during repository imports, so imported code remains compatible with the hosting runtime.
- Keep browser-safe proxy constants in the URL module and upstream request handling in server route handlers, so server logic stays out of the calculator bundle.
- Resolve destinations with independent official DNS services and fail closed if either address family cannot be verified; resolver failures are availability errors, not destination bans.
- Never rewrite upstream HTML denials or verification challenges; offer the original site without relays or automatic challenge retries.
- Keep calculator launch-sequence matching in a browser-safe pure helper so the hidden interaction can be tested without upstream requests.
- Inject a dedicated browser-safe worker runtime only into worker entry responses; workers lack the document hooks used by ordinary game pages.
- Scope shared asset cache keys to the proxy origin and request variants, and cache only explicitly public, non-personalized responses to avoid cross-page or cross-user reuse.
