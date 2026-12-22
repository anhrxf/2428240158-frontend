import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api, qs } from '../api'
import { punyaRole } from '../auth'
import { useCatalog } from '../catalog'
import { useWatchlist } from '../watchlist'
import { useApi } from '../useApi'
import ErrorBox from '../components/ErrorBox'
import FormDialog from '../components/FormDialog'
import Pagination from '../components/Pagination'
import SelectField from '../components/SelectField'
import { IconBookmark, IconPlus, IconSearch } from '../components/Icons'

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
  const { refreshCatalog } = useCatalog()
  const watchlist = useWatchlist()

  const negaraUrl = params.get('negara') || ''
  const savedOnly = params.get('saved') === '1'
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
  const { data: result, loading, error, reload } = useApi(savedOnly ? null : requestPath)

  // When filtering by Daftar Pribadi (?saved=1), render live-synchronized watchlist items
  const savedFilteredItems = useMemo(() => {
    if (!savedOnly) return []
    return watchlist.items.filter((item) => {
      if (filters.status && item.status !== filters.status) return false
      if (filters.studio && String(item.studioKode || '').toUpperCase() !== filters.studio.toUpperCase()) return false
      if (filters.negara && !String(item.negara || '').toLowerCase().includes(filters.negara.toLowerCase())) return false
      return true
    })
  }, [savedOnly, watchlist.items, filters])

  const items = savedOnly ? savedFilteredItems : (result?.data || [])
  const totalCount = savedOnly ? savedFilteredItems.length : (result?.total ?? 0)
  const page = savedOnly ? 1 : Number(result?.page ?? filters.page)
  const totalPages = savedOnly ? (savedFilteredItems.length > 0 ? 1 : 0) : Number(result?.totalPages ?? 0)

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
    if (!savedOnly && result && page > Math.max(totalPages, 1)) {
      updateParam('page', Math.max(totalPages, 1))
    }
  }, [savedOnly, result, page, totalPages, updateParam])

  const save = async (values) => {
    const body = keBody(values)
    await api(values._id ? `/tv-series/${values._id}` : '/tv-series', {
      method: values._id ? 'PUT' : 'POST',
      data: body,
    })
    reload()
    refreshCatalog()
  }

  const remove = async (item) => {
    if (!window.confirm(`Hapus serial “${item.judul}”?`)) return
    try {
      await api(`/tv-series/${item._id}`, { method: 'DELETE' })
      if (watchlist.has(item)) watchlist.remove(item)
      reload()
      refreshCatalog()
    } catch (reason) {
      window.alert(reason.message)
    }
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{savedOnly ? 'DAFTAR PRIBADI' : 'JELAJAHI KATALOG'}</p>
          <h1>
            {savedOnly ? (
              <>
                Daftar <span className="serif-italic">Pribadi.</span>
              </>
            ) : (
              <>
                Serial <span className="serif-italic">Streaming.</span>
              </>
            )}
          </h1>
          <p className="page-description">
            {savedOnly
              ? 'Koleksi serial pilihan yang Anda simpan dari Beranda maupun Katalog.'
              : 'Temukan, simpan, dan kelola serial pilihan dari berbagai studio Nusantara.'}
          </p>
        </div>
        <div className="page-heading-actions">
          <button
            className={`button ${savedOnly ? 'button-saved' : 'button-quiet'}`}
            type="button"
            aria-pressed={savedOnly}
            onClick={() => updateParam('saved', savedOnly ? '' : '1')}
          >
            <IconBookmark size={15} filled={savedOnly || watchlist.count > 0} />
            Daftar Pribadi ({watchlist.count})
          </button>
          {canWrite && (
            <button
              className="button button-primary"
              type="button"
              onClick={() => dialogRef.current?.open(keForm())}
            >
              <IconPlus size={15} />
              Tambah Serial
            </button>
          )}
        </div>
      </div>

      <section className="panel filters-panel" aria-label="Filter serial">
        <div className="filter-title">
          <div>
            <h2>Filter katalog</h2>
            <p className="muted">Atur hasil sesuai status, studio, atau tahun rilis.</p>
          </div>
          <span className="filter-icon" aria-hidden="true">
            <IconSearch size={17} />
          </span>
        </div>
        <div className="filters-toolbar">
          <label className="field" htmlFor="filter-status">
            <span>Status</span>
            <select id="filter-status" value={filters.status} onChange={(event) => updateParam('status', event.target.value)}>
              <option value="">Semua status</option>
              <option value="Tayang">Tayang</option>
              <option value="Tamat">Tamat</option>
            </select>
          </label>
          <label className="field" htmlFor="filter-studio">
            <span>Studio</span>
            <SelectField
              name="filter-studio"
              optionsFrom="/studios"
              value={filters.studio}
              onChange={(event) => updateParam('studio', event.target.value)}
              placeholder="Semua studio"
              valueKey="kode"
              labelKey="nama"
            />
          </label>
          <label className="field" htmlFor="filter-negara">
            <span>Negara studio</span>
            <input
              id="filter-negara"
              value={negaraDraft}
              placeholder="Mis. Indonesia"
              onChange={(event) => setNegaraDraftState({ query: negaraUrl, value: event.target.value })}
              onBlur={applyNegara}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  applyNegara()
                }
              }}
            />
          </label>
          {!savedOnly && (
            <>
              <label className="field" htmlFor="filter-sort">
                <span>Urutkan</span>
                <select id="filter-sort" value={filters.sort} onChange={(event) => updateParam('sort', event.target.value)}>
                  <option value="-createdAt">Terbaru</option>
                  <option value="judul">Judul A–Z</option>
                  <option value="-judul">Judul Z–A</option>
                  <option value="tahunRilis">Tahun terlama</option>
                  <option value="-tahunRilis">Tahun terbaru</option>
                  <option value="jumlahEpisode">Jumlah episode</option>
                </select>
              </label>
              <label className="field" htmlFor="filter-limit">
                <span>Baris per halaman</span>
                <select id="filter-limit" value={filters.limit} onChange={(event) => updateParam('limit', event.target.value)}>
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="20">20</option>
                </select>
              </label>
            </>
          )}
        </div>
      </section>

      {!savedOnly && <ErrorBox error={error} />}

      <section className="panel table-panel">
        <div className="panel-heading">
          <div>
            <h2>{savedOnly ? 'Serial tersimpan' : 'Daftar serial'}</h2>
            <p className="muted">
              {totalCount} judul {savedOnly ? 'di Daftar Pribadi Anda' : 'dalam katalog'}
            </p>
          </div>
          <span className="result-count">{totalCount} hasil</span>
        </div>
        {!savedOnly && loading ? (
          <p className="empty-state">Memuat serial...</p>
        ) : items.length === 0 ? (
          <p className="empty-state">
            {savedOnly
              ? 'Belum ada serial tersimpan yang cocok dengan filter ini. Klik ikon simpan pada Beranda atau Katalog.'
              : 'Belum ada serial yang cocok dengan filter ini.'}
          </p>
        ) : (
          <div className="table-wrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th>Serial</th>
                  <th>Status</th>
                  <th>Studio</th>
                  <th>Negara</th>
                  <th className="numeric">Episode</th>
                  <th className="numeric">Tahun</th>
                  <th>Daftar</th>
                  {(canWrite || canDelete) && <th>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const rowKey = item._id || item.slug
                  const isSaved = watchlist.has(item)
                  const studioLabel = item.studioNama || item.studioId?.nama || item.studio?.nama || '—'
                  const negaraLabel = item.negara || item.studio?.negara || '—'
                  return (
                    <tr key={rowKey}>
                      <td className="cell-primary" data-label="Serial">
                        <strong className="series-title">{item.judul}</strong>
                      </td>
                      <td data-label="Status">
                        <span className={`status-pill ${item.status === 'Tayang' ? 'status-live' : 'status-ended'}`}>
                          {item.status}
                        </span>
                      </td>
                      <td data-label="Studio">{studioLabel}</td>
                      <td data-label="Negara">{negaraLabel}</td>
                      <td className="numeric" data-label="Episode">{item.jumlahEpisode ?? '—'}</td>
                      <td className="numeric" data-label="Tahun">{item.tahunRilis ?? '—'}</td>
                      <td data-label="Daftar">
                        <button
                          className={`bookmark-row-btn ${isSaved ? 'is-saved' : ''}`}
                          type="button"
                          onClick={() => watchlist.toggle(item)}
                          aria-label={
                            isSaved
                              ? `Hapus ${item.judul} dari Daftar Pribadi`
                              : `Simpan ${item.judul} ke Daftar Pribadi`
                          }
                          aria-pressed={isSaved}
                          title={isSaved ? 'Tersimpan di Daftar Pribadi' : 'Simpan ke Daftar Pribadi'}
                        >
                          <IconBookmark size={14} filled={isSaved} />
                          <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
                        </button>
                      </td>
                      {(canWrite || canDelete) && (
                        <td className="table-actions" data-label="Aksi">
                          {canWrite && item._id && (
                            <button
                              className="button button-quiet button-small"
                              type="button"
                              onClick={() => dialogRef.current?.open(keForm(item))}
                            >
                              Ubah
                            </button>
                          )}
                          {canDelete && item._id && (
                            <button
                              className="button button-danger button-small"
                              type="button"
                              onClick={() => remove(item)}
                            >
                              Hapus
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          page={page}
          totalPages={totalPages}
          total={totalCount}
          onChange={(nextPage) => updateParam('page', nextPage)}
        />
      </section>
      {canWrite && <FormDialog ref={dialogRef} title="Data serial" fields={formFields} onSubmit={save} />}
    </section>
  )
}
