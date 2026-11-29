# Simplicity Global MCP Connectors

An isolated, default-deny foundation for evaluating Model Context Protocol servers.

## Upstream

The canonical MCP project is [modelcontextprotocol](https://github.com/modelcontextprotocol). Its [reference servers](https://github.com/modelcontextprotocol/servers) are educational examples, not a blanket production approval.

## State

Six candidates are listed as `discovered` only: Fetch, Git, Filesystem, Memory, Time and Sequential Thinking. No server is installed, launched, authenticated, connected or invoked by this package.

## Security boundary

- Connection descriptors are inert configuration records; they never launch a process or open a network connection.
- Remote Streamable HTTP endpoints require HTTPS. Endpoint URLs reject embedded credentials, query strings and fragments.
- Secrets are not stored in descriptors; only environment-variable names may be recorded for stdio candidates.
- A tool is allowed only when the runtime reports a verified authenticated connection and independently verified server identity, the exact server ID and version are locally approved, and the exact tool is present in the discovered server inventory and locally approved as read-only.
- Server-supplied descriptions and annotations do not establish trust or read-only status.
- Potential write/destructive tool names fail closed.

The runtime must enforce process isolation, network egress restrictions, version pinning, secret injection, audit logging, revocation and protocol validation outside this policy module.

## Development

Requires Node.js 22 or later:

```sh
npm test
```

Tests use synthetic fixtures and do not connect to external services.

## Scope

This package does not install plugins, provision infrastructure, create accounts, store credentials, start MCP servers, connect remote endpoints or grant production permissions. All such steps require a separate provider authorization and review.
