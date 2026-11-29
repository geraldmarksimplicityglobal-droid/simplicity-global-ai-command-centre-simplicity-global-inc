const SAFE_ID = /^[a-z0-9][a-z0-9._-]{1,63}$/;
const SAFE_ENV = /^[A-Z][A-Z0-9_]{0,127}$/;

export function createConnectionDescriptor(input) {
  if (!input || typeof input !== "object") throw new TypeError("Connection input is required");
  if (!SAFE_ID.test(input.connectorId ?? "")) throw new Error("Invalid connectorId");
  if (!["stdio", "streamable-http"].includes(input.transport)) throw new Error("Unsupported MCP transport");

  if (input.transport === "stdio") {
    if (typeof input.command !== "string" || !input.command.trim()) throw new Error("stdio command is required");
    if (!Array.isArray(input.args) || input.args.some((arg) => typeof arg !== "string")) throw new Error("stdio args must be strings");
    const envVarNames = Array.isArray(input.envVarNames) ? input.envVarNames.filter((v) => SAFE_ENV.test(v)) : [];
    return Object.freeze({
      connectorId: input.connectorId,
      transport: "stdio",
      command: input.command,
      args: [...input.args],
      envVarNames,
      state: "not_configured",
      authenticated: false,
      executable: false
    });
  }

  let url;
  try { url = new URL(input.url); } catch { throw new Error("A valid MCP endpoint URL is required"); }
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) {
    throw new Error("Remote MCP endpoints must use HTTPS");
  }
  if (url.username || url.password || url.hash || url.search) {
    throw new Error("Credentials, query strings and fragments are not allowed in endpoint URLs");
  }
  return Object.freeze({
    connectorId: input.connectorId,
    transport: "streamable-http",
    url: url.toString(),
    state: "not_configured",
    authenticated: false,
    executable: false
  });
}
