# MCP source activation review

**System:** SG-MCP-PLUGIN-CONNECTORS-001  
**Status:** Policy specification; no server is installed, authorized, or connected.

## Scope

The connector catalogue contains two different source classes:

- **GitHub MCP server** — an official, vendor-maintained server with a published hosted endpoint. This is a connection candidate, not evidence that the Simplicity Global host has completed OAuth or a health check.
- **MCP reference servers** — a collection of example implementations. It is not one deployable server and must not be installed or exposed as a collection.

## Mandatory review gates

Before activating any individual server:

1. Verify the upstream owner, repository identity, maintenance status, and official distribution channel.
2. Select an exact release and pin an immutable tag or commit. Floating tags and unpinned package versions are not acceptable for a production deployment.
3. Review the license, transitive dependencies, build scripts, release provenance, and known vulnerabilities.
4. Enumerate every exposed tool and resource. Approve only the minimum tool set needed for a defined workflow.
5. Review filesystem access, process execution, network egress, remote destinations, and data returned to the model.
6. Define host-managed authentication, token scope, secret storage, rotation, and revocation. Never put tokens in source, URLs, logs, or generated configuration.
7. Run the server in an isolated environment with bounded filesystem mounts, network policy, resource limits, and auditable logs.
8. Verify protocol compatibility, health checks, timeout behavior, error handling, and rollback.
9. Obtain separate approval for account authorization and production activation.

## Default policy

- Discovery does not imply trust, authorization, connectivity, or execution.
- The reference collection cannot be activated wholesale.
- Unknown sources, versions, tools, or connection modes fail closed.
- Write-capable tools are disabled unless a separate, explicit approval gate is implemented and passed.
- This foundation does not start servers, initiate OAuth, fetch secrets, or make external API calls.
- The package reports production activation as blocked in its review requirements.

## Current state

| Source | Catalogue state | Connection | Activation |
| --- | --- | --- | --- |
| GitHub MCP server | Discovered | Not configured | Blocked pending review and host authorization |
| MCP reference servers | Catalogued | Not configured | Blocked; select and review one package at a time |

## Next release gates

- Select the exact GitHub MCP release and verify its current tool inventory against the intended least-privilege use.
- If a reference server is needed, name one package and review its repository, dependencies, license, and runtime boundary individually.
- Complete host authorization only after the user explicitly approves the specific account and scopes.
- Run integration tests in an isolated environment before any production activation.
