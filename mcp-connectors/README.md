# Simplicity Global MCP Connectors

An isolated, default-deny foundation for evaluating Model Context Protocol servers.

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

## Discovery state

The catalog lists seven candidates: GitHub MCP Server, Fetch, Git, Filesystem, Memory, Time and Sequential Thinking. The six MCP reference-server candidates remain discovery-only. Reference-server inclusion is not a production approval.

## Security boundary

- Connection descriptors are inert configuration records; they never launch a process or open a network connection.
- Remote Streamable HTTP endpoints require HTTPS. Endpoint URLs reject embedded credentials, query strings and fragments.
- Secrets are not stored in descriptors; only environment-variable names may be recorded for stdio candidates.
- A tool is allowed only when the runtime reports a verified authenticated connection and independently verified server identity, the exact server ID and version are locally approved, and the exact tool is present in the discovered server inventory and locally approved as read-only.
- Server-supplied descriptions and annotations do not establish trust or read-only status.
- Potential write/destructive tool names fail closed.
- GitHub MCP toolsets may include write-capable actions. Only individually reviewed read-only tools may be enabled in the initial integration profile.

The runtime must enforce process isolation, network egress restrictions, version pinning, host-managed secret injection, audit logging, revocation and protocol validation outside this policy module.

## Development

Requires Node.js 22 or later:

```sh
npm test
```

Tests use synthetic fixtures and do not connect to external services.

## Scope

This package does not install plugins, provision infrastructure, create accounts, store credentials, start MCP servers, connect remote endpoints or grant production permissions. All such steps require separate provider authorization and review.
