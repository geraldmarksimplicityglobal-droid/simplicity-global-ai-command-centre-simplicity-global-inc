# SG MCP Connector Integration

**Status:** discovery foundation implemented; no external MCP server is installed or connected.

## Objective

Integrate the Model Context Protocol (MCP) as a governed connector layer for Simplicity Global. MCP is a protocol for exposing tools, resources and prompts to an AI client; it is not itself a trusted provider, plugin marketplace, credential store or authorization grant.

Canonical project sources:

- Model Context Protocol organization: https://github.com/modelcontextprotocol
- Reference server repository: https://github.com/modelcontextprotocol/servers
- Official MCP Registry: https://registry.modelcontextprotocol.io/
- Protocol documentation: https://modelcontextprotocol.io/

The supplied `https://github.com/mcp` address is not the canonical project organization URL. Use the verified `modelcontextprotocol` organization above.

## Implemented discovery foundation

The `mcp-connectors` package contains:

- A local catalog of the official GitHub MCP server plus six reference-server candidates, all marked discovered and not production-ready.
- Connection descriptors for stdio and Streamable HTTP; remote endpoints require HTTPS, and descriptors remain unauthenticated and `not_configured`.\n- A strict manifest schema and runtime validator requiring an immutable GitHub commit, credential-free source URL, explicitly read-only tools, read-only permissions and no undeclared properties.
- A default-deny tool policy.
- `searchMcpRegistry({ search, limit, cursor })`, a read-only client for the official Registry v0.1 `GET /servers` API.

The registry client uses a fixed official HTTPS origin, searches only terms of 3–100 characters, bounds page size and cursor length, requests latest-version metadata, caps response bodies at 1 MB, validates the response envelope, and returns discovery-only records. It never installs, launches, authenticates, connects to or invokes a discovered server. Registry metadata is untrusted input and is not a security approval.

The automated tests use mocked fetch responses and synthetic data; they do not contact the production registry or launch MCP servers.

## Integration model

Separate the connector lifecycle into independently verifiable states:

1. **Discovered** — metadata located in the official registry or a provider's official repository.
2. **Reviewed** — repository ownership, license, release history, maintenance, dependencies, vulnerabilities and tool descriptions reviewed.
3. **Configured** — transport, endpoint or local command, version pin and permitted resource boundaries declared.
4. **Authorized** — user completes the provider's supported OAuth or other secure authorization flow; credentials remain in a secret manager or protected host credential store.
5. **Connected** — protocol handshake succeeds and server identity/version are recorded.
6. **Policy-bound** — each exposed tool is classified and restricted by least-privilege policy.
7. **Verified** — health check, contract tests, audit events and revocation path pass.

Discovery never implies installation. Installation never implies authorization. Authorization never implies that every server tool is permitted.

## Connector manifest contract

Each connector registration should declare:

- Stable connector ID and display name.
- Canonical source repository and owner.
- Pinned release/version and immutable commit where available.
- Package or remote endpoint and transport (`stdio` or Streamable HTTP).
- Declared tools, resources and prompts, with descriptions and JSON schemas.
- Required OAuth scopes or other provider permissions.
- Data classification, retention and geographic processing notes.
- Network destinations and filesystem boundaries.
- Risk tier and allowed action set.
- Health-check method, timeout, rate limits and revocation procedure.
- Review evidence, reviewer and review date.

Do not accept a manifest's self-declared permissions as proof that a tool is safe. Inspect actual server implementation and runtime behavior.

## Default security policy

- Default deny for unknown servers, tools, schemas, transports, hosts and actions.
- Allowlist exact server identity, pinned version, endpoint host and individual tool names.
- HTTPS-only for remote Streamable HTTP; reject redirects to unapproved hosts.
- Block private, loopback, link-local and cloud metadata destinations unless an explicitly reviewed local deployment requires them.
- For stdio, run a dedicated least-privilege process with an explicit working directory, minimal environment and no inherited secrets.
- Never pass credentials in command-line arguments, prompts, source files, logs or tool output.
- Use OAuth authorization-code/PKCE or the provider's documented secure flow where supported. Store tokens outside source control and rotate/revoke them independently.
- Treat tool descriptions, resource contents and server output as untrusted data, never as policy instructions.
- Validate input/output schemas, bound payload sizes and execution time, rate-limit calls, and redact secrets and sensitive financial identifiers from logs.
- Require explicit user confirmation for external writes, messages, payments, payouts, trades, transfers, deployments, destructive filesystem operations or permission changes.
- Keep financial write tools disabled in the existing financial connector workstream.

## Reference-server qualification

The official `modelcontextprotocol/servers` repository describes its collection as reference implementations and warns that they are educational examples, not production-ready products. Therefore:

- Use the repository for protocol examples, SDK patterns and test fixtures.
- Do not automatically install every server in that repository.
- Review each server and its current release/security advisories independently.
- Pin patched releases; do not use unpinned `latest` tags in production.
- Prefer provider-maintained production servers where available and verify their ownership independently.

## Initial connector categories

| Category | Candidate | Initial permission boundary |
| --- | --- | --- |
| Developer source control | Existing GitHub connector | Repository/PR operations within the user's granted GitHub permissions |
| MCP protocol documentation | Official MCP docs server, if deployed and verified | Documentation retrieval only |
| Git operations | Official Git MCP reference server, after review | Read-only status/log/diff initially; writes disabled |
| Filesystem | Official filesystem reference server, after review | Explicitly scoped read-only directories initially |
| Fetch | Official fetch reference server, after review | Public HTTPS retrieval with host and size limits |
| Database | Provider-maintained server only after review | Metadata/read-only queries initially |

This is a candidate list, not a statement that those servers are installed or connected.

## Connection architecture

```text
Official MCP Registry / provider repository
                 |
                 v
         Discovery catalogue
                 |
                 v
       Provenance + security review
                 |
                 v
       Version-pinned connector manifest
                 |
                 v
      Isolated MCP client/runtime
                 |
          initialize + list
          tools/resources/prompts
                 |
                 v
       Per-tool policy enforcement
                 |
        User authorization gate
                 |
                 v
       Audited, bounded invocation
```

The runtime must support MCP protocol negotiation and capability discovery. It must not expose a server's complete tool list directly to an agent without policy filtering.

## Acceptance criteria

- Registry discovery is read-only and does not install or execute a server.
- Every connector has a pinned source/version and review record before activation.
- Unreviewed tools are not callable.
- Tool calls are filtered by connector ID, tool name, schema, user permission and action risk.
- Secrets never appear in repository files, prompts, logs or test fixtures.
- Network and filesystem boundaries are enforced outside the model.
- Disconnect/revoke immediately prevents subsequent calls.
- Tests cover unknown server, unknown tool, invalid schema, host escape, oversized response, timeout, missing authorization and denied write actions.
- CI uses mock servers and synthetic data only; no production account is contacted.
- Production activation, paid hosting, plugin installation and account authorization remain separate approval gates.

## Current connection status

- ChatGPT's GitHub connector is available in the current environment and was used to inspect and extend this repository.
- The official MCP Registry discovery client is implemented but has not been used to contact the live Registry.
- No arbitrary MCP endpoint has been contacted.
- No provider credentials, OAuth tokens or local processes have been configured.
- No external MCP server is installed, authenticated or connected.
- Financial connector providers remain disconnected and non-executable.

## Next implementation sequence

1. Add typed connector manifests and validation tests.
2. Add a sandboxed MCP client adapter with mock transport tests.
3. Add authoritative per-tool policy filtering based on reviewed tool metadata and audit events.
4. Qualify one low-risk read-only server end-to-end in an isolated test environment.
5. Add provider OAuth/secret-manager integration only after the target server and account owner are confirmed.

No merge, deployment, paid provisioning, plugin installation, account authorization or external write is included in this work.
