# SG Platform Connector Matrix

**Inspection date:** 2026-11-29  
**Mode:** read-only inspection; no external service writes performed.

| Provider | Observed access | Resource evidence | Current boundary |
| --- | --- | --- | --- |
| GitHub | Connected tool surface is accessible | Simplicity Global repository is visible; repository admin permission is present | Repository inspection and approved branch/file operations; no merge or deployment |
| Postman | Connected tool surface is accessible | Team workspace and four collections found, including the Official Domain Manual Checks collection | Collection inspected only; saved GET requests were not executed |
| Supabase | Connected tool surface is accessible | One organization found; project list returned empty | No database, schema, migrations, functions or project branches available to inspect |
| Parallel | Connected search tool returned results | Current MCP, Postman, GitHub and Supabase documentation discovered | Research only; no external account changes |
| Plugin Management | Discovery tools available | Search results show existing GitHub and Supabase integrations enabled; Postman-specific plugin not surfaced in the returned results | No installation or OAuth authorization performed |

## Postman collection inspected

The existing **Simplicity Global — Official Domain Manual Checks** collection contains four saved GET requests:

1. Homepage (apex)
2. WWW hostname
3. Robots policy
4. XML sitemap

The collection description explicitly states that the requests are saved but not executed and that domain registration, DNS, hosting and TLS must be confirmed before endpoints are treated as live.

## Supabase activation blocker

The connected Supabase organization currently has no projects returned by the project-list operation. Do not create a project or database automatically: project creation can incur recurring cost and requires a separate decision on organization, region and budget.

## Next safe integration gates

1. Use Postman collections as the API contract and test source of truth; run saved requests only against an explicitly confirmed target environment.
2. Use GitHub as source control and CI evidence; isolate connector work on branches based on `main`.
3. Bind Supabase only after an existing project is made available or a new project's cost and target are approved; use project-scoped, read-only MCP access for production inspection.
4. Use Parallel for sourced provider and protocol research; do not treat search output as authorization.
5. Install or connect additional plugins only after an exact plugin is discovered and the user completes any required authorization.

No secrets, API keys, tokens or account credentials belong in this matrix or in source control.
