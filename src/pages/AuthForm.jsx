import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { api } from '../api'
import { useAuth } from '../auth'
import ErrorBox from '../components/ErrorBox'

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register'
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ username: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const change = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    setErrors((current) => ({ ...current, [event.target.name]: '' }))
  }

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (values.username.trim().length < 3) nextErrors.username = 'Username minimal 3 karakter.'
    if (values.password.length < 8) nextErrors.password = 'Password minimal 8 karakter.'
    if (isRegister && values.confirmPassword !== values.password) nextErrors.confirmPassword = 'Konfirmasi password tidak sama.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setBusy(true)
    setServerError(null)
    try {
      if (isRegister) {
        await api('/auth/register', { method: 'POST', data: { username: values.username.trim(), password: values.password } })
        setNotice('Akun berhasil dibuat. Silakan masuk dengan akun Anda.')
        navigate('/login', { replace: true, state: { notice: 'Akun berhasil dibuat. Silakan masuk.' } })
      } else {
        await login(values.username.trim(), values.password)
        navigate(location.state?.from?.pathname || '/tv-series', { replace: true })
      }
    } catch (error) {
      setServerError(error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-identity">NPM: <strong>2428240158</strong></div>
      <section className="auth-card">
        <p className="eyebrow">KATALOG STREAMING · NPM 2428240158</p>
        <h1>{isRegister ? 'Buat akun baru' : 'Selamat datang kembali'}</h1>
        <p className="auth-intro">{isRegister ? 'Daftar untuk mengelola serial favorit Anda.' : 'Masuk untuk melihat katalog dan mengelola data.'}</p>
        {location.state?.notice && <div className="success-box">{location.state.notice}</div>}
        {notice && <div className="success-box">{notice}</div>}
        <ErrorBox error={serverError} />
        <form className="auth-fields" onSubmit={submit} noValidate>
          <label className="field" htmlFor="username"><span>Username</span>
            <input id="username" name="username" autoComplete="username" value={values.username} onChange={change} />
            {errors.username && <small className="field-error">{errors.username}</small>}
          </label>
          <label className="field" htmlFor="password"><span>Password</span>
            <input id="password" name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={values.password} onChange={change} />
            {errors.password && <small className="field-error">{errors.password}</small>}
          </label>
          {isRegister && <label className="field" htmlFor="confirmPassword"><span>Konfirmasi password</span>
            <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={change} />
            {errors.confirmPassword && <small className="field-error">{errors.confirmPassword}</small>}
          </label>}
          <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Memproses...' : isRegister ? 'Daftar' : 'Masuk'}</button>
        </form>
        <p className="auth-switch">{isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
          <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Masuk' : 'Daftar'}</Link>
        </p>
      </section>
    </main>
  )
}
