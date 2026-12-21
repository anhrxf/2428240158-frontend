import { Link, Route, Routes } from 'react-router'
import { WajibLogin } from './auth'
import Layout from './components/Layout'
import { resources } from './resources'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Profil from './pages/Profil'
import Register from './pages/Register'
import ResourcePage from './pages/ResourcePage'
import Streaming from './pages/Streaming'
import { IconArrowRight } from './components/Icons'

function NotFound() {
  return (
    <main className="not-found">
      <span className="auth-identity">NPM · 2428240158</span>
      <p className="eyebrow" style={{ marginTop: 24 }}>404 · HALAMAN TIDAK DITEMUKAN</p>
      <h1>
        Sepertinya halaman ini <span className="serif-italic">tidak ada.</span>
      </h1>
      <Link className="button button-primary" to="/">
        Kembali ke beranda
        <IconArrowRight size={15} />
      </Link>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="tv-series" element={<Streaming />} />
        {resources.map((resource) => (
          <Route
            key={resource.path}
            path={resource.path.replace(/^\//, '')}
            element={<ResourcePage resource={resource} />}
          />
        ))}
        <Route
          path="profil"
          element={
            <WajibLogin>
              <Profil />
            </WajibLogin>
          }
        />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
