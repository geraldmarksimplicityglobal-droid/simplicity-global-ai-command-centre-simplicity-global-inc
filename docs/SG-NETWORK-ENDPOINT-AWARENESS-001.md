# SG-NETWORK-ENDPOINT-AWARENESS-001

**Status:** Proposed project instruction  
**Scope:** Simplicity Global local-network endpoint awareness  
**Source:** Endpoints explicitly supplied by the project owner

## Canonical endpoint registry

| Alias | Exact endpoint | Role | Scheme / scope |
|---|---|---|---|
| `SG_LOCAL_WEB_UI` | `http://192.168.0.112:8080` | Local web interface / Desktop Commander web UI | HTTP on a private LAN |
| `SG_LOCAL_MCP` | `http://192.168.0.112:8090/mcp` | Model Context Protocol (MCP) service endpoint | HTTP on a private LAN |

Do not swap these aliases or silently rewrite their host, port, scheme, or path.

## ChatGPT and agent awareness instructions

1. Treat these two values as **network service endpoints**, not postal addresses, street addresses, GPS coordinates, or user-location information.
2. When the user says "Address 1", "web UI", or "local interface" in this project, resolve it to `SG_LOCAL_WEB_UI`.
3. When the user says "Address 2", "MCP", or "MCP endpoint" in this project, resolve it to `SG_LOCAL_MCP`.
4. If the user says only "the address" and the intended service is unclear, ask one short clarification rather than guessing.
5. Preserve the exact URL. In particular, `/mcp` is part of the MCP endpoint and must not be dropped.
6. These are RFC 1918 private-network addresses. They are normally reachable only from a device on the same LAN or an appropriately routed private network. Do not describe them as public internet services.
7. Do not assume either endpoint is online, healthy, authenticated, or reachable. Report availability only after an authorized, successful health or connection check.
8. Do not probe, scan, enumerate, exploit, or change either endpoint merely because it is listed here. Access only when the user requests a specific authorized operation and an appropriate connector or network tool is available.
9. Do not send secrets, API keys, cookies, credentials, personal data, or financial data to either endpoint unless the user explicitly authorizes the specific data flow and the endpoint's trust and transport protections have been verified.
10. Both endpoints currently use plain HTTP. Treat traffic as unencrypted in transit unless a separately verified secure tunnel or trusted network boundary protects it. Prefer HTTPS or a private authenticated tunnel for remote access.
11. Never expose these private endpoints in public documentation, public issues, public source code, or public-facing application output. Keep deployment-specific values in private configuration or environment variables when appropriate.
12. Do not treat these endpoints as replacements for the user's live geographic location. For nearby businesses, directions, or location-based services, use the user's actual location context or the explicit place the user names.
13. If either endpoint changes, update this registry and its aliases together. Do not infer that a new IP, port, or route is equivalent.

## Operational mapping

- Open the local UI only when a task requires the local Desktop Commander interface.
- Use the MCP URL only for MCP-client configuration or a user-authorized MCP connection.
- Do not assume the web UI and MCP listener share authentication, session state, capabilities, or access policy.
- Before configuring a client, verify its supported transport and authentication requirements from the actual service configuration or documentation; do not invent headers, tokens, or endpoint paths.
- Keep connection setup separate from operational execution. A configured URL does not itself authorize shell commands, file changes, deployments, payments, or other actions.

## Verification record

The endpoint strings and intended roles above are recorded from the user's supplied configuration and project context. This document does **not** assert that either service was contacted or verified as live. No connection attempt, network scan, authentication, configuration mutation, or remote action is performed by adding this registry.

## Change control

Any change to the endpoint registry should be reviewed as a project configuration change. Record the old and new values, the reason, the affected clients, and a successful authorized connectivity test before declaring the replacement operational.
