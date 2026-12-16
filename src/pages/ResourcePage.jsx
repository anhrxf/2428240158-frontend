import { useRef } from 'react'
import { api } from '../api'
import { punyaRole } from '../auth'
import { useApi } from '../useApi'
import ErrorBox from '../components/ErrorBox'
import FormDialog from '../components/FormDialog'

export default function ResourcePage({ resource }) {
  const { data, loading, error, reload } = useApi(resource.path)
  const dialogRef = useRef(null)
  const canWrite = punyaRole(...resource.writeRoles)
  const rows = Array.isArray(data) ? data : []

  const save = async (values) => {
    const id = values._id
    const body = Object.fromEntries(resource.fields.map((field) => [field.name, values[field.name]]))
    await api(id ? `${resource.path}/${id}` : resource.path, { method: id ? 'PUT' : 'POST', data: body })
    reload()
  }

  const remove = async (item) => {
    if (!window.confirm(`Hapus ${resource.singular} ${item.nama}?`)) return
    try {
      await api(`${resource.path}/${item._id}`, { method: 'DELETE' })
      reload()
    } catch (reason) {
      window.alert(reason.message)
    }
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div><p className="eyebrow">DATA MASTER</p><h1>{resource.title}</h1><p className="page-description">Kelola daftar studio yang tersedia di katalog.</p></div>
        {canWrite && <button className="button button-primary" type="button" onClick={() => dialogRef.current?.open({})}>+ Tambah Studio</button>}
      </div>
      <ErrorBox error={error} />
      <section className="panel table-panel">
        <div className="panel-heading"><div><h2>Daftar studio</h2><p className="muted">{rows.length} studio terdaftar</p></div></div>
        {loading ? <p className="empty-state">Memuat studio...</p> : rows.length === 0 ? <p className="empty-state">Belum ada data studio.</p> : (
          <div className="table-wrap"><table><thead><tr>{resource.columns.map((column) => <th key={column.key}>{column.label}</th>)}{canWrite && <th>Aksi</th>}</tr></thead>
            <tbody>{rows.map((row) => <tr key={row._id}>
              {resource.columns.map((column) => <td key={column.key}>{row[column.key] ?? '—'}</td>)}
              {canWrite && <td className="table-actions"><button className="button button-quiet button-small" type="button" onClick={() => dialogRef.current?.open(row)}>Ubah</button><button className="button button-danger button-small" type="button" onClick={() => remove(row)}>Hapus</button></td>}
            </tr>)}</tbody>
          </table></div>
        )}
      </section>
      {canWrite && <FormDialog ref={dialogRef} title="Studio" fields={resource.fields} onSubmit={save} />}
    </section>
  )
}
