# SG MCP Connectors

**System ID:** SG-MCP-PLUGIN-CONNECTORS-001

A provider-neutral MCP catalogue and connection-policy foundation for the Simplicity Global GEN SYSTEM.

## Registered sources

| Source | Classification | Intended use | Connection state |
| --- | --- | --- | --- |
| `github/github-mcp-server` | Official maintained server | GitHub repository, issue, pull-request and workflow context | Discovered; not connected |
| `modelcontextprotocol/servers` | Protocol reference collection | Individual examples and implementation patterns | Catalogued; not a production endpoint |

## GitHub MCP connection profile

The official GitHub server publishes a hosted remote endpoint:

`https://api.githubcopilot.com/mcp/`

The generated host profile uses HTTP transport and contains no token, PAT, client secret or authorization header. The MCP host must complete its own OAuth authorization flow. GitHub documents OAuth as the recommended method for remote access; the server does not itself provide the host's authentication service.

Local stdio OAuth and GitHub App deployment are supported modes, but they are not installed or activated by this package.

## Reference-server handling

The Model Context Protocol `servers` repository is a collection of reference implementations, not a single general-purpose production server. Do not clone, build, install or expose every package as one integration. Select each package individually, inspect its permissions and filesystem/network boundaries, pin a reviewed version, and test it in isolation before considering deployment.

## Safety and lifecycle

- Discovery and catalogue registration do not mean a server is connected.
- `providerConnected` remains false until a real host handshake and health check are independently verified.
- Authorization is performed by the MCP host; this package never stores tokens or credentials.
- Write-capable tools remain disabled in the connector policy.
- Reference packages are not auto-installed.
- Unknown integrations and unsupported connection modes fail closed.
- No external server is started, no OAuth flow is initiated, and no account permission is granted by the test suite.

## Development

Requires Node.js 22 or later.

```sh
npm test
```
