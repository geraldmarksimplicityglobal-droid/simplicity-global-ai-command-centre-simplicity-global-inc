# SG-MCP-GITHUB-001 — Official GitHub MCP integration

**Parent:** SG-MCP-CONNECTORS-001  
**Implementation branch:** `codex/sg-mcp-connectors-clean-001`  
**Status:** Discovered; connection and authorization pending  
**Mode:** Read-only-first

## 1. Upstream identity

- Official repository: https://github.com/github/github-mcp-server
- Hosted endpoint documented by GitHub: https://api.githubcopilot.com/mcp/
- Supported approaches: hosted remote MCP and local stdio server.
- Hosted transport: Streamable HTTP.
- Authentication: the host application must supply a valid GitHub access token. OAuth support depends on the MCP host and its GitHub App/OAuth configuration.

The supplied `https://github.com/mcp` address does not identify a repository. The canonical upstreams used here are GitHub's official server and the Model Context Protocol organization.

## 2. Connection lifecycle

1. Discover the upstream and review its official documentation and release.
2. Record the exact server identity and immutable release/version selected for deployment.
3. Configure the hosted endpoint or an isolated local stdio process.
4. Complete OAuth in the trusted host UI; do not paste tokens into prompts, source files or configuration committed to Git.
5. Verify the authenticated principal and server identity independently.
6. Enumerate available tools and their schemas.
7. Approve each permitted read-only tool in a local policy file.
8. Test against a non-production repository and retain audit evidence.
9. Enable only after the separate connection and scope approval.

## 3. Initial permission profile

Default deny. Do not enable repository writes, issue/PR creation or modification, workflow dispatch, code pushes, releases, secrets, organization administration, or other mutating actions in the initial profile.

A tool's name, description or server-supplied annotation is not sufficient evidence that it is read-only. The local policy must explicitly approve the exact tool and schema for the pinned server version.

## 4. Security and operational boundaries

- No credentials or tokens are stored in this repository.
- No endpoint has been contacted by this implementation.
- No OAuth consent has been granted.
- No local server process has been installed or launched.
- No GitHub MCP tool has been invoked through this new connector.
- The already connected ChatGPT GitHub integration is separate from this MCP connection.
- The connector policy is not a substitute for host sandboxing, process isolation, egress controls, secret storage or audit infrastructure.

## 5. Validation evidence

The package's Node.js tests use synthetic fixtures and must be run by the dedicated GitHub Actions workflow. A successful policy test run does not establish a live authenticated connection.

## 6. Official references

- GitHub MCP server: https://github.com/github/github-mcp-server
- GitHub remote host integration: https://github.com/github/github-mcp-server/blob/main/docs/host-integration.md
- GitHub setup documentation: https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/customize-copilot/extend-copilot-with-tools-and-context/set-up-the-github-mcp-server
- MCP reference servers: https://github.com/modelcontextprotocol/servers
