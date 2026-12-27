import { useState } from 'react'
import { useShop } from './App'
import { api, day, rm, useApi } from './store'

const EMPTY = { name: '', category: '', description: '', price: '', stock: 0, image_url: '', is_active: 1 }

// One form for products and customers. fields: [key, label, input props]
function Editor({ title, value, fields, onSave, onRemove, onClose }) {
  const [v, set] = useState(value)
  const [error, setError] = useState('')
  const [sure, setSure] = useState(false)
  const run = (job) => job().then(onClose, (e) => setError(e.message))
  return (
    <dialog className="bag" aria-label={title} ref={(d) => { if (d && !d.open) d.showModal() }} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); run(() => onSave(v)) }}>
        <header><h2>{title}</h2><button type="button" className="text" onClick={onClose}>Close</button></header>
        {fields.map(([key, label, { as: Tag = 'input', options, ...props } = {}]) => (
          <label key={key}>{label}
            {options ? <select value={v[key]} onChange={(e) => set({ ...v, [key]: e.target.value })}>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select>
              : <Tag {...props} value={v[key]} onChange={(e) => set({ ...v, [key]: e.target.value })} />}
          </label>
        ))}
        {error && <p className="error" role="alert">{error}</p>}
        <footer>
          <button className="button">Save</button>
          {onRemove && <button type="button" className="button plain" onClick={() => (sure ? run(onRemove) : setSure(true))}>{sure ? 'Delete for good' : 'Delete'}</button>}
        </footer>
      </form>
    </dialog>
  )
}

function OrderList() {
  const { data, error, load } = useApi('/admin/orders'), shop = useShop()
  const [problem, setProblem] = useState('')
  const answer = (id, status) => api(`/admin/orders/${id}`, { status }, 'PUT').then(() => setProblem(''), (e) => setProblem(e.message)).finally(() => { load(); shop.load() })
  const waiting = data?.filter((o) => o.status === 'Pending') || [], paid = data?.filter((o) => o.status !== 'Cancelled') || []
  return (
    <>
      <h1>{data ? (waiting.length ? `${waiting.length} to pack` : 'All packed') : 'Orders'}</h1>
      {data && <p>{rm(paid.reduce((s, o) => s + Number(o.total_amount), 0))} from {paid.length} orders.</p>}
      {(error || problem) && <p className="error" role="alert">{error || problem}</p>}
      <ul>
        {data?.map((o) => (
          <li key={o.id} className={o.status}>
            <span className="pics">{o.items.map((i, k) => <img key={k} src={i.image_url} alt="" />)}</span>
            <span><b>{o.full_name}</b>{o.items.map((i) => (i.quantity > 1 ? `${i.product_name} × ${i.quantity}` : i.product_name)).join(', ')}</span>
            <span className="wide">{o.address}</span>
            <span className="right"><b>{rm(o.total_amount)}</b>{day(o.created_at)}</span>
            <span className="acts">{o.status === 'Pending' ? <><button className="button plain" onClick={() => answer(o.id, 'Cancelled')}>Cancel</button><button className="button" onClick={() => answer(o.id, 'Shipped')}>Ship</button></> : o.status}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function Stock() {
  const { data, error, load } = useApi('/admin/products'), shop = useShop()
  const [edit, setEdit] = useState(null)
  const done = () => { load(); shop.load() }
  const low = data?.filter((p) => p.stock < 10).length
  return (
    <>
      <h1>{data ? (low ? `${low} running low` : 'Shelves are full') : 'Stock'}</h1>
      <p><button className="text" onClick={() => setEdit(EMPTY)}>Add a product</button></p>
      {error && <p className="error" role="alert">{error}</p>}
      <ul>
        {data?.map((p) => (
          <li key={p.id} className={p.is_active ? '' : 'Cancelled'}>
            <span className="pics"><img src={p.image_url} alt="" /></span>
            <span><b>{p.name}</b>{p.category}</span>
            <span className={`wide ${p.stock < 10 ? 'low' : ''}`}>{p.stock ? `${p.stock} in stock` : 'Sold out'}</span>
            <span className="right"><b>{rm(p.price)}</b>{p.is_active ? 'In the shop' : 'Hidden'}</span>
            <span className="acts">
              <button className="button plain" onClick={() => api(`/admin/products/${p.id}`, { ...p, is_active: p.is_active ? 0 : 1 }, 'PUT').then(done)}>{p.is_active ? 'Hide' : 'Show'}</button>
              <button className="button plain" onClick={() => setEdit(p)}>Edit</button>
            </span>
          </li>
        ))}
      </ul>
      {edit && <Editor key={edit.id || 'new'} title={edit.id ? edit.name : 'New product'} value={edit} onClose={() => { setEdit(null); done() }}
        fields={[['name', 'Name', { required: true }], ['category', 'When to use it'], ['description', 'Description', { as: 'textarea', rows: 4 }], ['price', 'Price in RM', { type: 'number', step: '0.01', min: '0.01', required: true }], ['stock', 'In stock', { type: 'number', min: 0, required: true }], ['image_url', 'Picture address']]}
        onSave={(v) => api(edit.id ? `/admin/products/${edit.id}` : '/admin/products', v, edit.id ? 'PUT' : 'POST')}
        onRemove={edit.id && (() => api(`/admin/products/${edit.id}`, undefined, 'DELETE'))} />}
    </>
  )
}

function Customers() {
  const { data, error, load } = useApi('/admin/users')
  const [edit, setEdit] = useState(null)
  return (
    <>
      <h1>{data ? `${data.length} accounts` : 'Customers'}</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <ul className="nopics">
        {data?.map((u) => (
          <li key={u.id}>
            <span><b>{u.username}</b>{u.email}</span>
            <span className="wide">{u.role === 'admin' ? 'Admin' : u.address}</span>
            <span className="right"><b>{rm(u.spent)}</b>{u.orders} orders</span>
            <span className="acts"><button className="button plain" onClick={() => setEdit(u)}>Edit</button></span>
          </li>
        ))}
      </ul>
      {edit && <Editor key={edit.id} title={edit.username} value={edit} onClose={() => { setEdit(null); load() }}
        fields={[['username', 'Name', { required: true }], ['email', 'Email', { type: 'email', required: true }], ['address', 'Address'], ['role', 'Role', { options: ['customer', 'admin'] }]]}
        onSave={(v) => api(`/admin/users/${edit.id}`, v, 'PUT')} />}
    </>
  )
}

const TABS = { Orders: OrderList, Stock, Customers }
export default function Admin() {
  const [tab, setTab] = useState('Orders'), View = TABS[tab]
  return (
    <main className="orders admin">
      <div className="tabs">{Object.keys(TABS).map((t) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
      <View />
    </main>
  )
}
