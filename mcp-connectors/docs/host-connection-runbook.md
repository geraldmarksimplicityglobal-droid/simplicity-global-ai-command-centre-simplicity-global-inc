# Host connection runbook — GitHub MCP

This runbook prepares the host-side connection. It does not authorize the connection or install anything on a workstation.

## Recommended remote profile

For a compatible MCP host that supports remote HTTP MCP and OAuth, use the official GitHub-hosted endpoint:

```json
{
  "servers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/"
    }
  }
}
```

The host must perform the OAuth authorization flow. Do not paste a PAT, OAuth token, client secret or refresh token into a repository file, issue, chat message or source-controlled configuration.

## Connection sequence

1. Confirm that the MCP host supports remote HTTP MCP and OAuth 2.1.
2. Add the credential-free server profile to that host's MCP settings.
3. Review the requested GitHub scopes and organization policies in the provider's authorization screen.
4. Authorize only the intended GitHub account and repositories.
5. Ask the host to list the server and its available tools.
6. Verify a read-only repository operation against an explicitly selected repository.
7. Keep write-capable tools disabled until they have their own review and approval gate.

## Local server alternative

GitHub also documents a local stdio server with OAuth login. Use the official release binary or official container image, pin a reviewed version, and run it under a dedicated least-privilege account. Do not use a broad personal token as a substitute for scoped authorization.

## Not performed by this repository change

- No OAuth authorization or GitHub App installation.
- No local binary or Docker image installation.
- No VS Code settings modification.
- No server process start or network handshake.
- No production connection verification.

The integration remains `discovered` and `providerConnected: false` until the host completes authorization and a live health check is recorded.
