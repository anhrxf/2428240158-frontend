import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api, qs } from '../api'
import { punyaRole } from '../auth'
import { useApi } from '../useApi'
import ErrorBox from '../components/ErrorBox'
import FormDialog from '../components/FormDialog'
import Pagination from '../components/Pagination'
import SelectField from '../components/SelectField'

const formFields = [
  { name: 'judul', label: 'Judul serial', required: true, validate: (value) => !String(value).trim() ? 'Judul wajib diisi.' : null },
  { name: 'jumlahEpisode', label: 'Jumlah episode', type: 'number', min: 1, required: true, validate: (value) => Number(value) < 1 ? 'Jumlah episode minimal 1.' : null },
  { name: 'status', label: 'Status', required: true, options: [{ value: 'Tayang', label: 'Tayang' }, { value: 'Tamat', label: 'Tamat' }] },
  { name: 'tahunRilis', label: 'Tahun rilis', type: 'number', required: true, validate: (value) => !value || Number(value) < 1900 ? 'Masukkan tahun rilis yang valid.' : null },
  { name: 'studio.nama', label: 'Nama studio', required: true, validate: (value) => !String(value).trim() ? 'Nama studio wajib diisi.' : null },
  { name: 'studio.negara', label: 'Negara studio' },
  { name: 'studioId', label: 'Studio terdaftar', optionsFrom: '/studios', placeholder: 'Tanpa relasi studio' },
]

const keForm = (item = {}) => ({
  _id: item._id,
  judul: item.judul ?? '',
  jumlahEpisode: item.jumlahEpisode ?? '',
  status: item.status ?? 'Tayang',
  tahunRilis: item.tahunRilis ?? '',
  studio: { nama: item.studio?.nama ?? '', negara: item.studio?.negara ?? '' },
  studioId: item.studioId?._id ?? item.studioId ?? '',
})

const keBody = (values) => ({
  judul: values.judul,
  jumlahEpisode: Number(values.jumlahEpisode),
  status: values.status,
  tahunRilis: Number(values.tahunRilis),
  studio: { nama: values.studio?.nama ?? '', negara: values.studio?.negara ?? '' },
  studioId: values.studioId || null,
})

export default function Streaming() {
  const [params, setParams] = useSearchParams()
  const negaraUrl = params.get('negara') || ''
  const [negaraDraftState, setNegaraDraftState] = useState({ query: negaraUrl, value: negaraUrl })
  const negaraDraft = negaraDraftState.query === negaraUrl ? negaraDraftState.value : negaraUrl
  const dialogRef = useRef(null)
  const canWrite = punyaRole('user', 'admin')
  const canDelete = punyaRole('admin')

  const filters = useMemo(() => ({
    status: params.get('status') || '',
    negara: params.get('negara') || '',
    studio: params.get('studio') || '',
    sort: params.get('sort') || '-createdAt',
    page: params.get('page') || '1',
    limit: params.get('limit') || '10',
  }), [params])
  const requestPath = `/tv-series${qs(filters)}`
  const { data: result, loading, error, reload } = useApi(requestPath)
  const items = result?.data || []
  const page = Number(result?.page ?? filters.page)
  const totalPages = Number(result?.totalPages ?? 0)

  const updateParam = useCallback((key, value) => {
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (value === '' || value === null || value === undefined) next.delete(key)
      else next.set(key, String(value))
      if (key !== 'page') next.set('page', '1')
      return next
    })
  }, [setParams])

  function applyNegara() {
    const value = negaraDraft.trim()
    if (value !== (params.get('negara') || '')) updateParam('negara', value)
  }

  useEffect(() => {
    if (result && page > Math.max(totalPages, 1)) updateParam('page', Math.max(totalPages, 1))
  }, [result, page, totalPages, updateParam])

  const save = async (values) => {
    const body = keBody(values)
    await api(values._id ? `/tv-series/${values._id}` : '/tv-series', {
      method: values._id ? 'PUT' : 'POST',
      data: body,
    })
    reload()
  }

  const remove = async (item) => {
    if (!window.confirm(`Hapus serial “${item.judul}”?`)) return
    try {
      await api(`/tv-series/${item._id}`, { method: 'DELETE' })
      reload()
    } catch (reason) {
      window.alert(reason.message)
    }
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div><p className="eyebrow">JELAJAHI KATALOG</p><h1>Serial Streaming</h1><p className="page-description">Temukan dan kelola serial dari berbagai studio.</p></div>
        {canWrite && <button className="button button-primary" type="button" onClick={() => dialogRef.current?.open(keForm())}>+ Tambah Serial</button>}
      </div>

      <section className="panel filters-panel" aria-label="Filter serial">
        <div className="filter-title"><div><h2>Filter katalog</h2><p className="muted">Atur hasil sesuai yang ingin Anda lihat.</p></div><span className="filter-icon">⌕</span></div>
        <div className="filters-toolbar">
          <label className="field" htmlFor="filter-status"><span>Status</span>
            <select id="filter-status" value={filters.status} onChange={(event) => updateParam('status', event.target.value)}>
              <option value="">Semua status</option><option value="Tayang">Tayang</option><option value="Tamat">Tamat</option>
            </select>
          </label>
          <label className="field" htmlFor="filter-studio"><span>Studio</span>
            <SelectField name="filter-studio" optionsFrom="/studios" value={filters.studio} onChange={(event) => updateParam('studio', event.target.value)} placeholder="Semua studio" valueKey="kode" labelKey="nama" />
          </label>
          <label className="field" htmlFor="filter-negara"><span>Negara studio</span>
            <input id="filter-negara" value={negaraDraft} placeholder="Mis. Jepang" onChange={(event) => setNegaraDraftState({ query: negaraUrl, value: event.target.value })} onBlur={applyNegara} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); applyNegara() } }} />
          </label>
          <label className="field" htmlFor="filter-sort"><span>Urutkan</span>
            <select id="filter-sort" value={filters.sort} onChange={(event) => updateParam('sort', event.target.value)}>
              <option value="-createdAt">Terbaru</option><option value="judul">Judul A–Z</option><option value="-judul">Judul Z–A</option>
              <option value="tahunRilis">Tahun terlama</option><option value="-tahunRilis">Tahun terbaru</option><option value="jumlahEpisode">Jumlah episode</option>
            </select>
          </label>
          <label className="field" htmlFor="filter-limit"><span>Baris per halaman</span>
            <select id="filter-limit" value={filters.limit} onChange={(event) => updateParam('limit', event.target.value)}>
              <option value="5">5</option><option value="10">10</option><option value="20">20</option>
            </select>
          </label>
        </div>
      </section>

      <ErrorBox error={error} />
      <section className="panel table-panel">
        <div className="panel-heading"><div><h2>Daftar serial</h2><p className="muted">{result?.total ?? 0} judul dalam katalog</p></div><span className="result-count">{result?.total ?? 0} hasil</span></div>
        {loading ? <p className="empty-state">Memuat serial...</p> : items.length === 0 ? <p className="empty-state">Belum ada serial yang cocok dengan filter ini.</p> : (
          <div className="table-wrap"><table><thead><tr>          <th>Serial</th><th>Status</th><th>Studio</th><th>Negara</th><th className="numeric">Episode</th><th className="numeric">Tahun</th>{(canWrite || canDelete) && <th>Aksi</th>}</tr></thead>
            <tbody>{items.map((item) => <tr key={item._id}>
              <td><strong className="series-title">{item.judul}</strong></td>
              <td><span className={`status-pill ${item.status === 'Tayang' ? 'status-live' : 'status-ended'}`}>{item.status}</span></td>
              <td>{item.studioId?.nama || item.studio?.nama || '—'}</td>
              <td>{item.studio?.negara ?? '—'}</td>
              <td className="numeric">{item.jumlahEpisode ?? '—'}</td>
              <td className="numeric">{item.tahunRilis ?? '—'}</td>
              {(canWrite || canDelete) && <td className="table-actions">
                {canWrite && <button className="button button-quiet button-small" type="button" onClick={() => dialogRef.current?.open(keForm(item))}>Ubah</button>}
                {canDelete && <button className="button button-danger button-small" type="button" onClick={() => remove(item)}>Hapus</button>}
              </td>}
            </tr>)}</tbody>
          </table></div>
        )}
        <Pagination page={page} totalPages={totalPages} total={result?.total ?? 0} onChange={(nextPage) => updateParam('page', nextPage)} />
      </section>
      {canWrite && <FormDialog ref={dialogRef} title="Data serial" fields={formFields} onSubmit={save} />}
    </section>
  )
}
