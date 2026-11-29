# Simplicity Global MCP Connectors

An isolated, default-deny foundation for evaluating Model Context Protocol servers and cataloguing the ChatGPT host connectors used during project execution.

## Canonical upstreams

- [Model Context Protocol organization](https://github.com/modelcontextprotocol)
- [MCP Registry](https://registry.modelcontextprotocol.io/) — discovery of published MCP server records.
- [MCP reference servers](https://github.com/modelcontextprotocol/servers) — educational reference implementations, not production-ready products by default.
- [GitHub's official MCP server](https://github.com/github/github-mcp-server) — official GitHub integration with local and hosted options.

## GitHub MCP candidate

The catalog includes `mcp.github` as a discovered candidate with the documented hosted Streamable HTTP endpoint:

`https://api.githubcopilot.com/mcp/`

The candidate supports hosted HTTP and local stdio as upstream options, and records host-managed OAuth/token authentication as a requirement. It remains `discovered`, not configured or connected. No access token, OAuth grant, personal access token or secret is stored in this repository.

The existing GitHub connector available inside ChatGPT is a separate integration and is not proof that this MCP endpoint has been authorized by the Simplicity Global application.

## Host connector inventory

The package separately records the five ChatGPT-hosted connector surfaces used by the project:

- GitHub — authenticated repository access.
- Postman — authenticated team workspace and collection access.
- Supabase — organization visible; no Supabase projects currently returned.
- Parallel — connected research/search surface.
- Plugin Management — plugin discovery and permission-management surface.

Use `listHostIntegrations()` or `getHostIntegration(id)` to inspect the snapshot inventory. These records describe host-session availability and observed resource state; they do not assert that the Simplicity Global application has independently configured an MCP endpoint, completed OAuth, or connected to each provider.

See [SG-PLATFORM-CONNECTORS-001](../docs/integrations/SG-PLATFORM-CONNECTORS-001.md) for observed scope and action boundaries.

## Discovery state

The MCP catalog lists seven candidates: GitHub MCP Server, Fetch, Git, Filesystem, Memory, Time and Sequential Thinking. The six MCP reference-server candidates remain discovery-only. Reference-server inclusion is not a production approval.

## Security boundary

- Connection descriptors are inert configuration records; they never launch a process or open a network connection.
- Remote Streamable HTTP endpoints require HTTPS. Endpoint URLs reject embedded credentials, query strings and fragments.
- Secrets are not stored in descriptors; only environment-variable names may be recorded for stdio candidates.
- A tool is allowed only when the runtime reports a verified authenticated connection and independently verified server identity, the exact server ID and version are locally approved, and the exact tool is present in the discovered server inventory and locally approved as read-only.
- Server-supplied descriptions and annotations do not establish trust or read-only status.
- Potential write/destructive tool names fail closed.
- GitHub MCP toolsets may include write-capable actions. Only individually reviewed read-only tools may be enabled in the initial MCP profile.
- Host connector writes remain subject to the target provider's permissions and per-operation policy. Destructive actions, merges, deployments, permission changes and financial transactions are separately gated.

The runtime must enforce process isolation, network egress restrictions, version pinning, host-managed secret injection, audit logging, revocation and protocol validation outside this policy module.

## Development

Requires Node.js 22 or later:

```sh
npm test
```

Tests use synthetic fixtures and do not connect to external services.

## Scope

This package does not install plugins, change ChatGPT permission settings, provision infrastructure, create accounts or Supabase projects, store credentials, start MCP servers, connect remote endpoints or grant production permissions. All such steps require separate provider authorization and review.
