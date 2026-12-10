/**
 * Dati offline in localStorage, separati per utente (chiavi `spando.offline.<sub>.*`): l'ultimo utente che ha fatto
 * l'accesso sul dispositivo, i giorni salvati e la coda delle modifiche. Tutto si cancella al logout.
 * localStorage puo' mancare (navigazione privata): ogni accesso e' protetto e l'app funziona solo online.
 */
const PREFIX = 'spando.offline.'
const USER_KEY = `${PREFIX}user`

export interface RememberedUser {
  sub: string
  username: string | null
}

export function readJson<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? undefined : (JSON.parse(raw) as T)
  } catch {
    return undefined
  }
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    // storage pieno o non disponibile: il dato non resta per l'uso offline
    return false
  }
}

export function rememberUser(user: RememberedUser) {
  writeJson(USER_KEY, { sub: user.sub, username: user.username ?? null })
}

export function rememberedUser(): RememberedUser | null {
  return readJson<RememberedUser>(USER_KEY) ?? null
}

/** Chiave di un dato dell'utente ricordato; null se nessuno ha fatto l'accesso su questo dispositivo. */
export function userKey(name: string): string | null {
  const user = rememberedUser()
  return user ? `${PREFIX}${user.sub}.${name}` : null
}

/** Cancella tutti i dati offline (utente ricordato, giorni, coda): al logout. */
export function clearOfflineData() {
  try {
    const keys: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith(PREFIX)) keys.push(key)
    }
    keys.forEach((key) => localStorage.removeItem(key))
  } catch {
    // niente da fare
  }
}
