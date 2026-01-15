import { useState, useCallback } from 'react'
import * as oauth from '../utils/oauth'

// Configuração OAuth
const OAUTH_CONFIG = {
  clientId: 'desktop_app',
  redirectUri: 'myapp://callback', // Deep link (custom protocol)
  authEndpoint: 'http://localhost:3000/api/auth/authorization',
  tokenEndpoint: 'http://localhost:3000/api/auth/exe-token',
}

export function useOAuth() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const startOAuth = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      // STEP 1: Gerar PKCE
      const { codeChallenge, codeVerifier } = await oauth.generatePKCE()
      
      // STEP 2: Construir URL de autorização
      const authUrl = oauth.buildAuthorizationUrl(
        codeChallenge,
        OAUTH_CONFIG.clientId,
        OAUTH_CONFIG.redirectUri,
        OAUTH_CONFIG.authEndpoint
      )

      // STEP 3: Abrir navegador
      const { invoke } = await import('@tauri-apps/api/core')
      await invoke('open_browser', { url: authUrl })

      // Retorna promise que será resolvida quando receber callback
      return new Promise((resolve, reject) => {
        // Listener para deep link callback
        const handleCallback = async (event) => {
          try {
            // URL recebida do deep link
            const callbackUrl = event.detail?.payload || event.detail || event.payload || event
            
            // STEP 4: Extrair código da URL
            const code = oauth.extractCodeFromUrl(callbackUrl)
            
            // STEP 5: Trocar código por token
            const codeVerifier = oauth.getCodeVerifier()
            if (!codeVerifier) {
              throw new Error('Code verifier not found')
            }

            const tokenData = await oauth.exchangeCodeForToken(
              code,
              codeVerifier,
              OAUTH_CONFIG.clientId,
              OAUTH_CONFIG.redirectUri,
              OAUTH_CONFIG.tokenEndpoint
            )

            // Limpar dados temporários
            oauth.clearPKCE()

            // Remover listener
            window.removeEventListener('oauth-callback', handleCallback)

            setLoading(false)
            resolve(tokenData)
          } catch (err) {
            window.removeEventListener('oauth-callback', handleCallback)
            setError(err.message)
            setLoading(false)
            reject(err)
          }
        }

        window.addEventListener('oauth-callback', handleCallback)

        // Timeout de segurança (5 minutos)
        setTimeout(() => {
          window.removeEventListener('oauth-callback', handleCallback)
          oauth.clearPKCE()
          setError('OAuth timeout')
          setLoading(false)
          reject(new Error('OAuth timeout'))
        }, 5 * 60 * 1000)
      })
    } catch (err) {
      setError(err.message)
      setLoading(false)
      oauth.clearPKCE()
      throw err
    }
  }, [])

  return {
    startOAuth,
    loading,
    error,
  }
}

