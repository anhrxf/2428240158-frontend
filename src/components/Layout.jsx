import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth'
import { useWatchlist } from '../watchlist'
import { useScrollProgress } from '../hooks/useMotion'
import { IconArrowRight, IconArrowUp, IconArrowUpRight, IconBookmark, IconCheck, IconClose } from './Icons'
import ThemeToggle from './ThemeToggle'

export default function Layout() {
  const { user, logout } = useAuth()
  const watchlist = useWatchlist()
  const navigate = useNavigate()
  const location = useLocation()
  const progress = useScrollProgress()
  const [scrolled, setScrolled] = useState(false)
  const [menuPath, setMenuPath] = useState(null)
  const menuOpen = menuPath === location.pathname

  const isLanding = location.pathname === '/'
  const watchlistTarget = user ? '/profil#daftar-pribadi' : '/tv-series?saved=1'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const toggleMenu = () => {
    setMenuPath((prev) => (prev === location.pathname ? null : location.pathname))
  }

  const handleLogout = () => {
    setMenuPath(null)
    logout()
    navigate('/login', { replace: true })
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app-shell">
      <header className={`topbar ${scrolled ? 'is-scrolled' : ''} ${!isLanding ? 'is-solid' : ''}`}>
        <div className="scroll-progress-track" aria-hidden="true">
          <div
            className="scroll-progress-bar"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
        <div className="topbar-inner">
          <div className="brand-group">
            <Link className="brand" to="/" aria-label="Katalog Streaming Beranda">
              <span className="brand-mark">K.</span>
              <span className="brand-text">
                Katalog<span className="brand-light">Streaming</span>
              </span>
            </Link>
          </div>

          <nav
            className={`main-nav ${menuOpen ? 'is-open' : ''}`}
            aria-label="Navigasi utama"
          >
            <NavLink to="/" end>Beranda</NavLink>
            <NavLink to="/tv-series">Serial Streaming</NavLink>
            <NavLink to="/studios">Studio</NavLink>
            <NavLink to="/profil">Profil</NavLink>

            <div className="mobile-menu-auth">
              {user ? (
                <>
                  <div className="mobile-menu-user">
                    <span className="mobile-menu-username">{user.username}</span>
                    <span className={`role-badge role-${user.role}`}>{user.role}</span>
                  </div>
                  <button
                    className="button button-quiet"
                    type="button"
                    onClick={handleLogout}
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <div className="mobile-menu-buttons">
                  <Link className="button button-quiet" to="/login">Masuk</Link>
                  <Link className="button button-primary" to="/register">
                    Daftar
                    <IconArrowUpRight size={14} />
                  </Link>
                </div>
              )}
            </div>
          </nav>

          <div className="account">
            {watchlist.count > 0 && (
              <Link
                className="nav-watchlist-pill"
                to={watchlistTarget}
                title={`Daftar Pribadi (${watchlist.count} serial tersimpan)`}
                aria-label={`Daftar Pribadi, ${watchlist.count} serial tersimpan`}
              >
                <IconBookmark size={13} filled />
                <span>{watchlist.count}</span>
              </Link>
            )}
            <ThemeToggle />
            <div className="account-desktop">
              {user ? (
                <>
                  <span className="account-name">{user.username}</span>
                  <span className={`role-badge role-${user.role}`}>{user.role}</span>
                  <button
                    className="button button-quiet button-small"
                    type="button"
                    onClick={handleLogout}
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <>
                  <Link className="nav-ghost-link" to="/login">Masuk</Link>
                  <Link className="button button-primary button-nav" to="/register">
                    Daftar
                    <IconArrowUpRight size={14} />
                  </Link>
                </>
              )}
            </div>

            <button
              className="menu-toggle"
              type="button"
              aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={menuOpen}
              onClick={toggleMenu}
            >
              {menuOpen ? (
                <IconClose size={18} />
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          className="mobile-nav-backdrop"
          aria-hidden="true"
          onClick={() => setMenuPath(null)}
        />
      )}

      <main className={isLanding ? 'landing-main' : 'main-content'}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-top">
            <div>
              <Link className="brand" to="/" aria-label="Katalog Streaming">
                <span className="brand-mark">K.</span>
                <span className="brand-text">
                  Katalog<span className="brand-light">Streaming</span>
                </span>
              </Link>
              <p className="footer-tagline">
                Rumah untuk kisah dan perspektif baru.
                <br />
                Sebuah pengalaman katalog serial Nusantara.
              </p>
            </div>

            <div className="footer-links" aria-label="Tautan footer">
              <Link to="/tv-series">Serial Streaming</Link>
              <Link to="/studios">Studio</Link>
              <Link to="/profil">Profil</Link>
              <Link to={watchlistTarget}>
                Daftar Pribadi{watchlist.count > 0 ? ` (${watchlist.count})` : ''}
              </Link>
            </div>

            <div className="footer-identity">
              <p className="eyebrow">IDENTITAS PROYEK</p>
              <span className="footer-npm">NPM 2428240158</span>
              <p className="footer-note">Katalog demonstrasi · Tanpa pemutaran episode</p>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 Katalog Streaming</span>
            <span className="footer-motto">SETIAP KISAH PUNYA TEMPAT.</span>
            <button className="back-to-top" type="button" onClick={scrollToTop}>
              Kembali ke atas
              <IconArrowUp size={13} />
            </button>
          </div>
        </div>
      </footer>

      {watchlist.toast && (
        <div
          key={watchlist.toast.id}
          className={`toast-notification ${watchlist.toast.type === 'added' ? 'is-added' : 'is-removed'}`}
          role="status"
          aria-live="polite"
        >
          <span className="toast-icon" aria-hidden="true">
            {watchlist.toast.type === 'added' ? <IconCheck size={14} /> : <IconBookmark size={14} />}
          </span>
          <div className="toast-content">
            <strong>{watchlist.toast.title}</strong>
            <span>{watchlist.toast.message}</span>
          </div>
          {watchlist.toast.type === 'added' && (
            <Link
              className="toast-action"
              to={watchlistTarget}
              onClick={watchlist.dismissToast}
            >
              Lihat Daftar
              <IconArrowRight size={13} />
            </Link>
          )}
          <button
            className="toast-close"
            type="button"
            aria-label="Tutup notifikasi"
            onClick={watchlist.dismissToast}
          >
            <IconClose size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
