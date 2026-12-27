import { Link, useLocation } from 'react-router-dom'
import { day, rm, useApi } from './store'

const STATUS = { Pending: 'Being packed', Shipped: 'On its way', Cancelled: 'Cancelled' }

export default function Orders() {
  const { data, error } = useApi('/orders'), done = useLocation().state
  return (
    <main className="orders">
      <h1>{done?.id ? `Thank you. Order ${done.id} is in.` : 'Your orders'}</h1>
      {done?.code && <p className="reward">You have spent over RM 500 with us, so here is RM 20 off your next order: <b>{done.code}</b></p>}
      {error && <p className="error" role="alert">{error}</p>}
      {data && !data.length && <p>No orders yet. <Link to="/#shop">See the shelf</Link></p>}
      <ul>
        {data?.map((o) => (
          <li key={o.id}>
            <span className="pics">{o.items.map((i, k) => <img key={k} src={i.image_url} alt="" />)}</span>
            <span><b>{o.items.map((i) => (i.quantity > 1 ? `${i.product_name} × ${i.quantity}` : i.product_name)).join(', ')}</b>Order {o.id}, {day(o.created_at)}</span>
            <span className="right"><b>{rm(o.total_amount)}</b>{STATUS[o.status]}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
