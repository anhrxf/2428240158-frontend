import { useApi } from '../useApi'
import ErrorBox from '../components/ErrorBox'

function ProfileDetails() {
  const { data, loading, error, reload } = useApi('/auth/me')
  return (
    <section className="page profile-page">
      <div className="page-heading"><div><p className="eyebrow">AKUN ANDA</p><h1>Profil</h1><p className="page-description">Halaman ini hanya tersedia setelah Anda masuk.</p></div></div>
      <ErrorBox error={error} />
      <section className="panel profile-card">
        {loading ? <p className="empty-state">Memuat profil...</p> : data && <>
          <div className="avatar">{data.username?.slice(0, 1).toUpperCase()}</div>
          <div className="profile-data">
            <div><span>Username</span><strong>{data.username}</strong></div>
            <div><span>Role</span><strong className={`role-badge role-${data.role}`}>{data.role}</strong></div>
            <div><span>Berlaku sampai</span><strong>{new Date(data.berlakuSampai).toLocaleString('id-ID')}</strong></div>
            <div><span>NPM</span><strong>2428240158</strong></div>
          </div>
          <button className="button button-quiet" type="button" onClick={reload}>Muat ulang profil</button>
        </>}
      </section>
    </section>
  )
}

export default function Profil() {
  return <ProfileDetails />
}
