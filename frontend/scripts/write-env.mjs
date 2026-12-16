import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

function trimTrailingSlash(value) {
  return value.replace(/\/+$/, '');
}

const rawApi = (process.env.CONVENE_API_URL || '').trim();
let apiUrl = '/api';
let derivedHubUrl = '/comments';

if (rawApi) {
  const normalized = trimTrailingSlash(rawApi);
  if (normalized.endsWith('/api')) {
    apiUrl = normalized;
    derivedHubUrl = `${normalized.slice(0, -4)}/comments`;
  } else {
    apiUrl = `${normalized}/api`;
    derivedHubUrl = `${normalized}/comments`;
  }
}

const hubUrl = trimTrailingSlash((process.env.CONVENE_HUB_URL || '').trim()) || derivedHubUrl;
const rawAuthMode = (process.env.CONVENE_AUTH_MODE || (rawApi ? 'demo' : 'keycloak')).trim().toLowerCase();
const authMode = rawAuthMode === 'demo' ? 'demo' : 'keycloak';
const keycloakIssuer =
  trimTrailingSlash((process.env.CONVENE_KEYCLOAK_ISSUER || '').trim()) || '/realms/convene';
const keycloakClientId =
  (process.env.CONVENE_KEYCLOAK_CLIENT_ID || '').trim() || 'convene-web';

const targetPath = resolve(process.cwd(), 'src/environments/environment.prod.ts');
const content = `import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: true,
  apiUrl: ${JSON.stringify(apiUrl)},
  hubUrl: ${JSON.stringify(hubUrl)},
  authMode: ${JSON.stringify(authMode)},
  keycloakIssuer: ${JSON.stringify(keycloakIssuer)},
  keycloakClientId: ${JSON.stringify(keycloakClientId)},
};
`;

writeFileSync(targetPath, content, 'utf8');
console.log(`[write-env] Generated environment.prod.ts -> apiUrl=${apiUrl}, hubUrl=${hubUrl}, authMode=${authMode}`);
