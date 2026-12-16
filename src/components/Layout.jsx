import { NavLink, Outlet, Link, useNavigate } from 'react-router'
import { useAuth } from '../auth'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-group">
            <Link className="brand" to="/tv-series" aria-label="Katalog Streaming">
              <span className="brand-mark">K</span>
              <span>Katalog<span className="brand-light">Streaming</span></span>
            </Link>
            <div className="identity">NPM: <strong>2428240158</strong></div>
          </div>
          <nav className="main-nav" aria-label="Navigasi utama">
            <NavLink to="/tv-series">Serial Streaming</NavLink>
            <NavLink to="/studios">Studio</NavLink>
            <NavLink to="/profil">Profil</NavLink>
          </nav>
          <div className="account">
            {user ? (
              <>
                <span className="account-name">{user.username}</span>
                <span className={`role-badge role-${user.role}`}>{user.role}</span>
                <button className="button button-quiet button-small" type="button" onClick={handleLogout}>Keluar</button>
              </>
            ) : (
              <>
                <Link className="button button-quiet button-small" to="/login">Masuk</Link>
                <Link className="button button-primary button-small" to="/register">Daftar</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="main-content"><Outlet /></main>
      <footer className="footer"><span>Katalog Streaming</span><span>NPM: 2428240158</span></footer>
    </div>
  )
}
