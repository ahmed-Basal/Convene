import type { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: false,
  apiUrl: '/api',
  hubUrl: '/comments',
  authMode: 'keycloak',
  keycloakIssuer: '/realms/convene',
  keycloakClientId: 'convene-web',
};
