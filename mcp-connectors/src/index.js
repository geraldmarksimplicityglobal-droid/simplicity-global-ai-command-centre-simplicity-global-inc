export { listMcpIntegrations, getMcpIntegration } from './registry.js';
export { evaluateMcpConnection } from './policy.js';

export function getGitHubHostConfig() {
  return {
    servers: {
      github: {
        type: 'http',
        url: 'https://api.githubcopilot.com/mcp/'
      }
    }
  };
}
