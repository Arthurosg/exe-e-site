import { useState, useEffect, useRef, memo } from 'react'
import './App.css'
import { useOAuth } from './hooks/useOAuth'

const GAMES = [
  { id: 'valorant', name: 'VALORANT', font: 'Rajdhani' },
  { id: 'lol', name: 'LEAGUE OF LEGENDS', font: 'Inter' },
  { id: 'tft', name: 'TEAMFIGHT TACTICS', font: 'Inter' },
  { id: 'cs2', name: 'COUNTER-STRIKE 2', font: 'Orbitron' },
]

// Window dimensions
const MAIN_SIZE = { width: 420, height: 660 }
const OVERLAY_SIZE = { width: 70, height: 70 }

// Tauri API helpers
const tauriWindow = () => import('@tauri-apps/api/window').then(m => m.getCurrentWindow())
const tauriEvent = () => import('@tauri-apps/api/event')

// Switch to overlay mode (small floating button)
async function switchToOverlay() {
  try {
    const win = await tauriWindow()
    const { LogicalSize, LogicalPosition } = await import('@tauri-apps/api/dpi')
    const { invoke } = await import('@tauri-apps/api/core')
    
    // Esconde da taskbar primeiro
    await win.setSkipTaskbar(true)
    await win.setAlwaysOnTop(true)
    await win.setSize(new LogicalSize(OVERLAY_SIZE.width, OVERLAY_SIZE.height))
    
    // Position in bottom-right corner
    const { availWidth, availHeight } = window.screen
    await win.setPosition(new LogicalPosition(availWidth - OVERLAY_SIZE.width - 20, availHeight - OVERLAY_SIZE.height - 100))
    
    // Garante que está interativo inicialmente (sem WS_EX_TRANSPARENT)
    // Isso permite que apareça em fullscreen e seja clicável
    try {
      await invoke('set_window_interactive', { interactive: true })
    } catch (e) {
      console.warn('set_window_interactive (initial):', e)
    }
    
    // Força aparecer sobre jogos fullscreen (Windows)
    // Aplica múltiplas vezes para garantir que funcione mesmo em fullscreen exclusivo
    const applyTopmost = async () => {
      try {
        await invoke('set_window_topmost_for_fullscreen')
      } catch (e) {
        console.warn('set_window_topmost_for_fullscreen:', e)
      }
    }
    
    // Aplica imediatamente e depois periodicamente para manter sobre fullscreen
    setTimeout(applyTopmost, 10)
    setTimeout(applyTopmost, 50)
    setTimeout(applyTopmost, 100)
    setTimeout(applyTopmost, 200)
    setTimeout(applyTopmost, 500)
    setTimeout(applyTopmost, 1000)
    
    // Mantém aplicando periodicamente enquanto em overlay (a cada 500ms para fullscreen)
    const topmostInterval = setInterval(applyTopmost, 500)
    
    // Armazena o interval para limpar depois (será usado quando sair do overlay)
    window._topmostInterval = topmostInterval
  } catch (e) { console.error('switchToOverlay:', e) }
}

// Switch back to main app
async function switchToMain() {
  try {
    const win = await tauriWindow()
    const { LogicalSize } = await import('@tauri-apps/api/dpi')
    const { invoke } = await import('@tauri-apps/api/core')
    
    // Para o interval de topmost se estiver rodando
    if (window._topmostInterval) {
      clearInterval(window._topmostInterval)
      window._topmostInterval = null
    }
    
    // Torna a janela interativa novamente (remove transparente)
    try {
      await invoke('set_window_interactive', { interactive: true })
    } catch (e) {
      console.warn('set_window_interactive (main):', e)
    }
    
    await win.setAlwaysOnTop(false)
    await win.setSkipTaskbar(false) // Mostra na taskbar novamente
    await win.setSize(new LogicalSize(MAIN_SIZE.width, MAIN_SIZE.height))
    await win.center()
    await win.setFocus()
  } catch (e) { console.error('switchToMain:', e) }
}

// Title Bar
function TitleBar({ minimal, gameActive, onBackToOverlay }) {
  const minimize = () => {
    // Se jogo ativo, volta para overlay ao invés de minimizar
    if (gameActive && onBackToOverlay) {
      onBackToOverlay()
    } else {
      tauriWindow().then(w => w.minimize()).catch(() => {})
    }
  }
  
  const close = () => {
    // Se jogo ativo, volta para overlay ao invés de fechar
    if (gameActive && onBackToOverlay) {
      onBackToOverlay()
    } else {
      tauriWindow().then(w => w.destroy()).catch(() => {})
    }
  }

  if (minimal) return null

  return (
    <div className="title-bar" data-tauri-drag-region>
      <div className="title-bar-controls">
        <button className="title-btn minimize" onClick={minimize} title={gameActive ? "Voltar para overlay" : "Minimizar"}>
          <svg width="12" height="12" viewBox="0 0 12 12">
            <line x1="2" y1="6" x2="10" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
        <button className="title-btn close" onClick={close} title={gameActive ? "Voltar para overlay" : "Fechar"}>
          <svg width="12" height="12" viewBox="0 0 12 12">
            <path d="M2 2L10 10M10 2L2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </div>
  )
}

// Game Card
const GameCard = memo(({ game }) => (
  <div className="game-card" data-game={game.id}>
    <span className="game-name" style={{ fontFamily: game.font }}>{game.name}</span>
  </div>
))

// Games Carousel
function GamesCarousel() {
  const ref = useRef(null)
  
  useEffect(() => {
    const el = ref.current
    if (!el) return
    
    let pos = 0, id
    const animate = () => {
      pos = (pos + 0.5) % (182 * GAMES.length)
      el.style.transform = `translateX(-${pos}px)`
      id = requestAnimationFrame(animate)
    }
    id = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <div className="carousel-container">
      <div className="carousel" ref={ref}>
        {[...GAMES, ...GAMES].map((g, i) => <GameCard key={`${g.id}-${i}`} game={g} />)}
      </div>
    </div>
  )
}

// Login Modal
function LoginModal({ isOpen, onClose, onLogin }) {
  const { startOAuth, loading, error } = useOAuth()

  if (!isOpen) return null

  const handleOAuthLogin = async () => {
    try {
      const tokenData = await startOAuth()
      
      // Armazenar token (ajuste conforme necessário)
      localStorage.setItem('oauth_token', JSON.stringify(tokenData))
      
      // Fechar modal e chamar callback de login
      onLogin()
    } catch (err) {
      console.error('OAuth error:', err)
      // Erro já é gerenciado pelo hook
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <div className="modal-header">
          <h2>Entrar</h2>
          <p>Faça login na sua conta</p>
        </div>
        <div className="login-form">
          {error && (
            <div className="error-message" style={{ color: 'var(--accent-primary)', padding: '10px', marginBottom: '20px' }}>
              {error}
            </div>
          )}
          <div className="form-actions" style={{ flexDirection: 'column', gap: '12px' }}>
            <button 
              type="button" 
              className="btn-primary" 
              onClick={handleOAuthLogin}
              disabled={loading}
            >
              {loading ? 'Abrindo navegador...' : 'Entrar com OAuth'}
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Home Page
function HomePage({ onShowLogin }) {
  return (
    <main className="main-content">
      <header className="header">
        <div className="logo">
          <span className="logo-text">Pro</span>
          <span className="logo-accent">Phase</span>
        </div>
      </header>
      <section className="games-section"><GamesCarousel /></section>
      <section className="cta-section">
        <div className="cta-content">
          <h1 className="cta-title">SUAS PARTIDAS<br/><span className="highlight">COM MAIS EMOÇÃO</span></h1>
          <p className="cta-subtitle">Bora fazer tips e jogar valendo?</p>
        </div>
        <button className="cta-button" onClick={onShowLogin}>
          <span>BORA!</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </section>
    </main>
  )
}

// Tracking Card
const TrackingCard = memo(({ game, isActive }) => (
  <div className={`tracking-card ${isActive ? 'active' : ''}`} data-game={game.id}>
    <div className="tracking-card-icon">
      {isActive && <div className="pulse-ring" />}
      <div className={`status-dot ${isActive ? 'active' : ''}`} />
    </div>
    <span className="tracking-card-name" style={{ fontFamily: game.font }}>{game.name}</span>
    {isActive && <span className="tracking-card-status">DETECTADO</span>}
  </div>
))

// Floating Overlay Button
function OverlayButton({ game, onClick }) {
  const timeoutRef = useRef(null)
  
  // Limpa timeout quando componente desmonta
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])
  
  // Torna a janela transparente quando o mouse sai (não bloqueia eventos do jogo)
  // Usa um delay para evitar que fique transparente muito rápido
  const handleMouseLeave = async () => {
    // Limpa timeout anterior se existir
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    // Espera 2 segundos antes de tornar transparente
    timeoutRef.current = setTimeout(async () => {
      try {
        const { invoke } = await import('@tauri-apps/api/core')
        await invoke('set_window_interactive', { interactive: false })
      } catch (e) {
        console.warn('set_window_interactive (false):', e)
      }
    }, 2000)
  }
  
  // Torna a janela interativa quando o mouse entra (permite cliques)
  const handleMouseEnter = async () => {
    // Cancela o timeout de tornar transparente
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    
    try {
      const { invoke } = await import('@tauri-apps/api/core')
      await invoke('set_window_interactive', { interactive: true })
    } catch (e) {
      console.warn('set_window_interactive (true):', e)
    }
  }
  
  return (
    <div 
      className="overlay-container" 
      data-tauri-drag-region
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button className="overlay-button" onClick={onClick} title="Abrir ProPhase">
        <div className="overlay-pulse" />
        <div className="overlay-icon">
          <span className="overlay-logo">P</span>
        </div>
        <div className="overlay-game-indicator">{game?.name?.slice(0, 3) || '...'}</div>
      </button>
    </div>
  )
}

// Tracking Page
function TrackingPage({ onBack, detected, isOverlay, onToggleOverlay }) {
  if (isOverlay) {
    const game = GAMES.find(g => g.id === detected)
    return <OverlayButton game={game} onClick={onToggleOverlay} />
  }

  return (
    <main className="main-content tracking-page">
      <header className="header">
        <button className="back-button" onClick={onBack}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <div className="logo">
          <span className="logo-text">Pro</span>
          <span className="logo-accent">Phase</span>
        </div>
      </header>
      <section className="tracking-status-section">
        <div className="tracking-spinner-container">
          <div className="tracking-spinner" />
          <div className="tracking-spinner-inner" />
        </div>
        <h2 className="tracking-title">TRACKING</h2>
        <p className="tracking-subtitle">
          {detected ? `${GAMES.find(g => g.id === detected)?.name} detectado!` : 'Aguardando jogo...'}
        </p>
      </section>
      <section className="tracking-cards-section">
        <div className="tracking-cards-grid">
          {GAMES.map(g => <TrackingCard key={g.id} game={g} isActive={detected === g.id} />)}
      </div>
      </section>
    </main>
  )
}

// App
export default function App() {
  const [page, setPage] = useState('home')
  const [showLogin, setShowLogin] = useState(false)
  const [detected, setDetected] = useState(null)
  const [isOverlay, setIsOverlay] = useState(false)
  const prevDetected = useRef(null)
  const userOpenedMenu = useRef(false) // Flag para saber se o usuário abriu o menu manualmente

  // Listener para deep link OAuth callback do Tauri
  useEffect(() => {
    let unlisten
    
    const setupOAuthListener = async () => {
      try {
        const { listen } = await import('@tauri-apps/api/event')
        
        // Listener para evento do Tauri quando deep link é ativado
        const result = await listen('oauth-callback-url', (event) => {
          const callbackUrl = event.payload
          
          // Dispara evento customizado para o hook useOAuth processar
          window.dispatchEvent(new CustomEvent('oauth-callback', {
            detail: { payload: callbackUrl }
          }))
        })
        
        unlisten = result
      } catch (e) {
        console.warn('OAuth listener setup error:', e)
      }
    }
    
    setupOAuthListener()
    
    return () => {
      if (unlisten && typeof unlisten === 'function') {
        unlisten()
      }
    }
  }, [])

  // Verifica estado inicial do jogo ao abrir o app
  useEffect(() => {
    const checkInitial = async () => {
      try {
        const { invoke } = await import('@tauri-apps/api/core')
        const initialGame = await invoke('check_initial_game_state')
        if (initialGame) {
          setDetected(initialGame)
          setPage('tracking')
          // Se o jogo já está rodando, vira overlay após um pequeno delay
          setTimeout(() => {
            setIsOverlay(true)
            switchToOverlay()
          }, 1000)
        }
      } catch (e) {
        console.warn('check_initial_game_state:', e)
      }
    }
    checkInitial()
  }, [])

  // Listen for game detection (desde o início)
  useEffect(() => {
    let unlisten
    tauriEvent().then(({ listen }) => {
      listen('tracker:update', e => {
        const game = e.payload.game
        setDetected(game)
        // Se detectou um jogo e está na home, muda automaticamente para tracking
        if (game && page === 'home') {
          setPage('tracking')
        }
      }).then(fn => unlisten = fn)
    }).catch(() => {})
    return () => unlisten?.()
  }, [page])

  // Auto-switch to overlay when game detected
  useEffect(() => {
    let timeout
    
    // Detectou um NOVO jogo (transição de null para jogo)
    const isNewGame = detected && !prevDetected.current
    
    if (detected) {
      // Se não está na página de tracking, muda automaticamente
      if (page !== 'tracking') {
        setPage('tracking')
      }
      
      // Vira overlay automaticamente quando detectar NOVO jogo
      if (isNewGame && !isOverlay) {
        userOpenedMenu.current = false // Reseta flag para novo jogo
        timeout = setTimeout(() => {
          setIsOverlay(true)
          switchToOverlay()
        }, 1500)
      }
    }
    // Game closed: switch back to main (só se estava em overlay)
    else if (!detected && prevDetected.current) {
      userOpenedMenu.current = false // Reseta flag quando jogo fecha
      
      if (isOverlay) {
        timeout = setTimeout(() => {
          setIsOverlay(false)
          switchToMain()
        }, 3000)
      }
    }
    
    prevDetected.current = detected
    
    return () => {
      clearTimeout(timeout)
      if (window._topmostInterval) {
        clearInterval(window._topmostInterval)
        window._topmostInterval = null
      }
    }
  }, [detected, page, isOverlay])

  // Vira overlay quando está na tela de tracking com jogo detectado
  // (para quando o usuário navega manualmente para tracking)
  useEffect(() => {
    let timeout
    
    if (page === 'tracking' && detected && !isOverlay && !userOpenedMenu.current) {
      timeout = setTimeout(() => {
        setIsOverlay(true)
        switchToOverlay()
      }, 1500)
    }
    
    return () => clearTimeout(timeout)
  }, [page, detected, isOverlay])
  
  // Limpa o interval quando o componente desmontar
  useEffect(() => {
    return () => {
      if (window._topmostInterval) {
        clearInterval(window._topmostInterval)
        window._topmostInterval = null
      }
    }
  }, [])

  // Toggle between overlay and main view
  const toggleOverlay = async () => {
    if (isOverlay) {
      // Usuário está abrindo o menu manualmente
      userOpenedMenu.current = true
      setIsOverlay(false)
      await switchToMain()
    } else {
      setIsOverlay(true)
      await switchToOverlay()
    }
  }

  // Volta para overlay (quando jogo ativo)
  const backToOverlay = async () => {
    setIsOverlay(true)
    await switchToOverlay()
  }

  return (
    <div className={`app ${isOverlay ? 'overlay-mode' : ''}`}>
      <TitleBar 
        minimal={isOverlay} 
        gameActive={detected && page === 'tracking'} 
        onBackToOverlay={backToOverlay} 
      />
      {page === 'home' 
        ? <HomePage onShowLogin={() => setShowLogin(true)} /> 
        : <TrackingPage 
            onBack={() => { setPage('home'); if (isOverlay) { setIsOverlay(false); switchToMain() } }} 
            detected={detected}
            isOverlay={isOverlay}
            onToggleOverlay={toggleOverlay}
          />
      }
      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} onLogin={() => { setShowLogin(false); setPage('tracking') }} />
    </div>
  )
}
