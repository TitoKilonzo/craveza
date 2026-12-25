import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Clock3, Flame, LogOut, PackageCheck, ShoppingBag, UserRound } from 'lucide-react';
import { apiRequest, formatKES, type User } from '../lib/api';
import SafeImage from '../components/SafeImage';

const tokenKey = 'ember_saffron_token';
const userKey = 'ember_saffron_user';
type CustomerOrder = { id: string; orderNumber: string; customerName: string; status: string; paymentMethod: string; paymentStatus: string; total: number; createdAt: string; items: Array<{ productName: string; quantity: number; lineTotal: number }> };

export default function CustomerPortal() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem(tokenKey);
    if (!token) { navigate('/sign-in', { replace: true }); return; }
    apiRequest<User>('/auth/me', {}, token)
      .then(async (account) => {
        if (account.role === 'admin' || account.role === 'staff') { navigate('/admin', { replace: true }); return; }
        setUser(account);
        localStorage.setItem(userKey, JSON.stringify(account));
        const history = await apiRequest<{ orders: CustomerOrder[] }>('/account/orders', {}, token);
        setOrders(history.orders);
      })
      .catch((requestError) => {
        setError(requestError instanceof Error ? requestError.message : 'We could not load your account.');
        localStorage.removeItem(tokenKey);
        localStorage.removeItem(userKey);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  function signOut() {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(userKey);
    navigate('/', { replace: true });
  }

  const activeOrders = orders.filter((order) => !['completed', 'cancelled'].includes(order.status));

  return (
    <main className="customer-portal">
      <header className="portal-header">
        <Link to="/" className="auth-brand"><span className="auth-brand-mark"><Flame size={23}/></span><span><strong>craveza</strong><small>A LITTLE BOLD IN EVERY BITE</small></span></Link>
        <nav><Link to="/#menu">Explore menu</Link><Link to="/#offers">Offers</Link></nav>
        <div className="portal-profile-wrap">
          <button className="portal-profile-trigger" onClick={() => setProfileOpen((value) => !value)} aria-expanded={profileOpen}><span className="portal-avatar"><UserRound size={17}/></span><span>{user?.name || 'My account'}</span>{profileOpen ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}</button>
          {profileOpen && <div className="portal-profile-menu"><div><b>{user?.name || 'Customer'}</b><small>{user?.email || ''}</small></div><button onClick={signOut}><LogOut size={16}/> Sign out</button></div>}
        </div>
      </header>
      <section className="portal-main">
        <div className="portal-welcome"><div><span className="auth-kicker">YOUR CRAVEZA SPACE</span><h1>Hello, <em>{user?.name?.split(' ')[0] || 'there'}.</em></h1><p>Keep up with your orders and get back to the food you love.</p></div><Link to="/#menu" className="portal-order-button">Order something good <ArrowRight size={17}/></Link></div>
        {loading && <div className="portal-message">Loading your account...</div>}
        {error && !loading && <div className="auth-error">{error} <Link to="/sign-in">Sign in again</Link></div>}
        {!loading && user && <>
          <div className="portal-stat-grid"><article><span><PackageCheck/></span><div><small>All orders</small><strong>{orders.length}</strong></div></article><article><span><Clock3/></span><div><small>In progress</small><strong>{activeOrders.length}</strong></div></article><article><span><ShoppingBag/></span><div><small>Total spent</small><strong>{formatKES(orders.reduce((sum, order) => sum + order.total, 0))}</strong></div></article></div>
          <section className="portal-orders"><div className="portal-section-heading"><div><span className="auth-kicker">YOUR ORDER HISTORY</span><h2>Every good <em>thing.</em></h2></div><span>{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span></div>
            {orders.length ? <div className="portal-order-list">{orders.map((order) => <article className="portal-order-card" key={order.id}><div className="portal-order-icon"><ShoppingBag/></div><div className="portal-order-main"><div className="portal-order-title"><b>{order.orderNumber}</b><span className={`portal-status status-${order.status}`}>{order.status.replaceAll('_', ' ')}</span></div><p>{order.items.map((item) => `${item.quantity} × ${item.productName}`).join(' · ')}</p><small>{new Date(order.createdAt).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })} · {order.paymentMethod.toUpperCase()} · {order.paymentStatus}</small></div><strong>{formatKES(order.total)}</strong></article>)}</div> : <div className="portal-empty"><SafeImage src="/images/food-fallback.svg" alt="Craveza kitchen illustration"/><h3>Your next favourite is waiting.</h3><p>You have not placed an order yet. Explore the menu and let us take care of dinner.</p><Link to="/#menu" className="portal-order-button">Browse the menu <ArrowRight size={17}/></Link></div>}
          </section>
        </>}
        <footer className="portal-footer"><Link to="/"><ArrowLeft size={15}/> Back to Craveza home</Link><span>Freshly made in Nairobi, Kenya.</span></footer>
      </section>
    </main>
  );
}
