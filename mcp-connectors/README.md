# Simplicity Global MCP Connectors

A default-deny integration foundation for Model Context Protocol (MCP) servers and tool providers.

## Upstream source

The supplied `https://github.com/mcp` address is not a specific repository. The canonical MCP organization is [modelcontextprotocol](https://github.com/modelcontextprotocol). This package uses its [reference server catalog](https://github.com/modelcontextprotocol/servers), [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) and [MCP Registry](https://github.com/modelcontextprotocol/registry) as upstream discovery and protocol references.

**Important:** the official `modelcontextprotocol/servers` repository explicitly describes its servers as reference implementations for education and SDK examples, not production-ready integrations. Each candidate must pass Simplicity Global's own security and operational review before connection.

## Initial connector candidates

| Connector | Intended capability | Initial state |
| --- | --- | --- |
| GitHub MCP Server | GitHub repository and development tools | Discovered; not configured |\n| Fetch | Retrieve remote content | Discovered; not configured |
| Git | Inspect approved repositories | Discovered; not configured |
| Filesystem | Access explicitly scoped directories | Discovered; not configured |
| Memory | Application-managed context store | Discovered; not configured |
| Time | Time and timezone utilities | Discovered; not configured |
| Sequential Thinking | Structured reasoning support | Discovered; not configured |

The catalog is a discovery list, not an installation manifest. It includes GitHub's official MCP server and selected Model Context Protocol reference-server candidates. No server is launched, installed, authenticated or connected by this package. The GitHub remote endpoint is metadata only; OAuth and host authorization remain separate.

## Official MCP Registry discovery

`searchMcpRegistry({ search, limit, cursor })` performs a bounded, read-only search against the official Registry v0.1 API. It uses the fixed HTTPS host `registry.modelcontextprotocol.io`, requests `version=latest`, validates the response envelope, caps response size, and returns metadata marked `discovered`, `configured: false`, `authenticated: false`, and `installable: false`.

The client does not publish, install, launch, authenticate, connect to, or invoke any returned server. Registry metadata is untrusted discovery input and is not a security approval.

## Connector manifest contract\n\n`schemas/connector-manifest.schema.json` defines the versioned manifest shape. `validateMcpManifest()` enforces the runtime boundary: immutable GitHub commit SHA, credential-free HTTPS GitHub source, explicit tool names and descriptions, every tool marked read-only, read-only permissions, bounded host/path declarations, and rejection of unknown properties. Manifests contain no token or credential values.\n\n## Transport model

- **stdio:** the MCP client launches a local subprocess and exchanges protocol messages over stdin/stdout. The command and arguments must be reviewed before launch.
- **Streamable HTTP:** a separately hosted server exposes an MCP endpoint. Remote endpoints must use HTTPS. Plain HTTP is accepted only for loopback development endpoints.
- Credentials are supplied out-of-band by a secure runtime/secret manager. This package stores only approved environment-variable names, never secret values.

## Security lifecycle

1. Discover and identify the upstream server, owner, license, release and provenance.
2. Review source, dependencies, tool inventory, declared permissions and data flows.
3. Pin an immutable release or image digest and generate an SBOM.
4. Configure an isolated runtime with least-privilege filesystem/network access.
5. Authorize the exact account through a supported secure flow.
6. Inspect tools and resources; explicitly allowlist each permitted read-only tool.
7. Run health checks and protocol conformance tests.
8. Promote to connected only after independent verification and operator approval.

Connection descriptors created here remain `not_configured` and unauthenticated. A tool call is denied unless the runtime reports a verified connection, the tool is explicitly allowlisted and the tool is declared read-only. Potential write tools fail closed.

## Development

```sh
npm test
```

Run tests from this directory with Node.js 22 or later. Tests use mocked fetch responses and synthetic metadata; they do not contact the production Registry or launch MCP servers.

## Scope boundary

This package does not install ChatGPT plugins, create external accounts, store credentials, start MCP processes, connect remote endpoints, execute tool calls, or grant production permissions. ChatGPT plugin installation/connection is a separate user-authorized platform action. Financial actions remain governed by `financial-connectors` and its stricter transaction-specific approval gates.
