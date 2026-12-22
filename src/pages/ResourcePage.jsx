import { useRef } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import { punyaRole } from '../auth'
import { useCatalog } from '../catalog'
import { useApi } from '../useApi'
import ErrorBox from '../components/ErrorBox'
import FormDialog from '../components/FormDialog'
import { IconArrowUpRight, IconPlus } from '../components/Icons'

export default function ResourcePage({ resource }) {
  const { data, loading, error, reload } = useApi(resource.path)
  const { studioCountById, studios: syncedStudios, refreshCatalog } = useCatalog()
  const dialogRef = useRef(null)
  const canWrite = punyaRole(...resource.writeRoles)
  const rows = Array.isArray(data) ? data : []

  const getStudioStats = (row) => {
    const match = syncedStudios.find((s) => s._id === row._id || s.kode === row.kode)
    return {
      total: studioCountById[row._id] ?? studioCountById[row.kode] ?? 0,
      tayang: match?.tayangCount ?? 0,
      tamat: match?.tamatCount ?? 0,
    }
  }

  const save = async (values) => {
    const id = values._id
    const body = Object.fromEntries(resource.fields.map((field) => [field.name, values[field.name]]))
    await api(id ? `${resource.path}/${id}` : resource.path, { method: id ? 'PUT' : 'POST', data: body })
    reload()
    refreshCatalog()
  }

  const remove = async (item) => {
    if (!window.confirm(`Hapus ${resource.singular} ${item.nama}?`)) return
    try {
      await api(`${resource.path}/${item._id}`, { method: 'DELETE' })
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
          <p className="eyebrow">DATA MASTER</p>
          <h1>
            <span className="serif-italic">{resource.title}</span> Nusantara.
          </h1>
          <p className="page-description">Kelola daftar rumah produksi dan pantau jumlah serial aktif di setiap studio.</p>
        </div>
        {canWrite && (
          <button
            className="button button-primary"
            type="button"
            onClick={() => dialogRef.current?.open({})}
          >
            <IconPlus size={15} />
            Tambah Studio
          </button>
        )}
      </div>

      <ErrorBox error={error} />

      <section className="panel table-panel">
        <div className="panel-heading">
          <div>
            <h2>Daftar studio</h2>
            <p className="muted">{rows.length} studio terdaftar</p>
          </div>
          <span className="result-count">{rows.length} studio</span>
        </div>
        {loading ? (
          <p className="empty-state">Memuat studio...</p>
        ) : rows.length === 0 ? (
          <p className="empty-state">Belum ada data studio.</p>
        ) : (
          <div className="table-wrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  {resource.columns.map((column) => (
                    <th key={column.key}>{column.label}</th>
                  ))}
                  <th className="numeric">Jumlah Serial</th>
                  <th>Katalog</th>
                  {canWrite && <th>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const stats = getStudioStats(row)
                  return (
                    <tr key={row._id}>
                      {resource.columns.map((column) => (
                        <td
                          key={column.key}
                          className={column.key === 'nama' ? 'cell-primary' : ''}
                          data-label={column.label}
                        >
                          {column.key === 'nama' ? (
                            <strong className="series-title">{row[column.key] ?? '—'}</strong>
                          ) : (
                            row[column.key] ?? '—'
                          )}
                        </td>
                      ))}
                      <td className="numeric" data-label="Jumlah Serial">
                        <strong className="series-title">{stats.total}</strong>
                        {stats.total > 0 && (
                          <span className="muted studio-breakdown">
                            ({stats.tayang} tayang · {stats.tamat} tamat)
                          </span>
                        )}
                      </td>
                      <td data-label="Katalog">
                        <Link
                          className="table-inline-link"
                          to={`/tv-series?studio=${row.kode}`}
                        >
                          Lihat serial
                          <IconArrowUpRight size={13} />
                        </Link>
                      </td>
                      {canWrite && (
                        <td className="table-actions" data-label="Aksi">
                          <button
                            className="button button-quiet button-small"
                            type="button"
                            onClick={() => dialogRef.current?.open(row)}
                          >
                            Ubah
                          </button>
                          <button
                            className="button button-danger button-small"
                            type="button"
                            onClick={() => remove(row)}
                          >
                            Hapus
                          </button>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {canWrite && <FormDialog ref={dialogRef} title="Studio" fields={resource.fields} onSubmit={save} />}
    </section>
  )
}
