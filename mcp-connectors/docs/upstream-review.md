# MCP upstream review

## Source identity

The short URL supplied for this work, `https://github.com/mcp`, does not identify a specific repository. The official Model Context Protocol GitHub organization is [modelcontextprotocol](https://github.com/modelcontextprotocol).

## Reviewed upstream repositories

- [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers): reference implementations and examples.
- [modelcontextprotocol/typescript-sdk](https://github.com/modelcontextprotocol/typescript-sdk): TypeScript SDK source.
- [modelcontextprotocol/registry](https://github.com/modelcontextprotocol/registry): server discovery registry.
- [modelcontextprotocol/inspector](https://github.com/modelcontextprotocol/inspector): inspection and testing tool.

## Findings and constraints

The upstream servers README states that its reference servers are educational examples and are not production-ready by default. It documents two standard transports: stdio and Streamable HTTP. stdio runs as a client-managed subprocess; Streamable HTTP exposes an endpoint. The official README also points users to the MCP Registry for broader server discovery.

The current TypeScript SDK main branch reports a 2.0.0 alpha package version. This implementation therefore does not pin or add an alpha SDK dependency. Select a stable, supported SDK release only after checking its current published package, compatibility and security advisories.

## Production gate

Before a connector is enabled, record:
- upstream repository and maintainer identity;
- immutable source revision and license;
- package/image provenance, SBOM and vulnerability review;
- tool/resource inventory and declared side effects;
- exact network and filesystem boundaries;
- authentication method and secret-manager reference;
- data retention, logging and redaction behavior;
- test evidence, operator approval and rollback procedure.

No upstream reference server is considered trusted solely because it belongs to the official organization.
