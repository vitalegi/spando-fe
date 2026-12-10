import { defineAuthStore } from '@vitalegi/auth-cognito'
import { readJson, writeJson } from '@/offline/storage'

/** Utente corrente, da GET /api/auth/me (servizio condiviso `auth`). */
export interface AuthUser {
  sub: string
  username?: string | null
}

/** Configurazione pubblica del client Cognito, da GET /api/auth/config. */
interface RemoteConfig {
  client_id: string
  authorize_url: string
}

const CONFIG_KEY = 'spando.auth-config'
const AUTHORIZE_SUFFIX = '/oauth2/authorize'

/**
 * Dominio e client id di Cognito non stanno nell'immagine: si leggono all'avvio dal servizio `auth` e si tengono in
 * localStorage per avviare l'app anche senza rete. In sviluppo valgono le variabili VITE_* (vedi .env.example).
 */
async function loadConfig(): Promise<{ cognitoDomain: string; clientId: string }> {
  const fromEnv = {
    cognitoDomain: import.meta.env.VITE_COGNITO_DOMAIN ?? '',
    clientId: import.meta.env.VITE_COGNITO_CLIENT_ID ?? '',
  }
  if (fromEnv.cognitoDomain && fromEnv.clientId) return fromEnv
  if (import.meta.env.VITE_SANDBOX_USER) return fromEnv
  try {
    const response = await fetch('/api/auth/config')
    if (response.ok) {
      const body = (await response.json()) as RemoteConfig
      const config = {
        cognitoDomain: body.authorize_url.replace(AUTHORIZE_SUFFIX, ''),
        clientId: body.client_id,
      }
      writeJson(CONFIG_KEY, config)
      return config
    }
  } catch {
    // senza rete si usa l'ultima configurazione salvata
  }
  return readJson<typeof fromEnv>(CONFIG_KEY) ?? fromEnv
}

const config = await loadConfig()

/**
 * Autenticazione Cognito (Hosted UI + PKCE) da @vitalegi/auth-cognito: token solo in memoria, sessione ripristinata
 * dal cookie di refresh httpOnly del servizio `auth`.
 */
export const useAuthStore = defineAuthStore<AuthUser>({
  ...config,
  redirectUri: import.meta.env.VITE_REDIRECT_URI ?? `${window.location.origin}/callback`,
  // Login simulato: SOLO per la sandbox di Claude, insieme al backend avviato col profilo "sandbox"
  sandboxUser: import.meta.env.VITE_SANDBOX_USER || undefined,
  storageKeyPrefix: 'spando',
})
