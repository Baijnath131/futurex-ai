import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { supabase } from './supabase';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function Header({ user }) {
  return <header>
    <Link className="logo" to="/">F<span>X</span> <b>FutureX AI</b></Link>
    <nav>
      <a href="/#services">Services</a>
      <a href="/#about">Founder</a>
      <a href="/#pricing">Packages</a>
      {user ? <Link className="pill" to="/admin">Admin</Link> : <Link className="pill" to="/login">Admin login</Link>}
    </nav>
  </header>;
}

function Home() {
  const [form, setForm] = useState({ name: '', email: '', service: 'SEO & Search Growth', message: '' });
  const [message, setMessage] = useState('');

  async function send(event) {
    event.preventDefault();
    setMessage('Sending…');
    try {
      const response = await fetch(API + '/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not send enquiry.');
      setMessage('Thank you — your enquiry was received.');
      setForm({ name: '', email: '', service: 'SEO & Search Growth', message: '' });
    } catch (error) {
      setMessage(error.message + ' Check backend and Supabase configuration.');
    }
  }

  const services = [
    ['SEO & Search Growth', 'SEO audits, keyword research, on-page SEO and local search foundations.'],
    ['Website Development', 'Responsive business websites and landing pages.'],
    ['AI Chatbots', 'Helpful FAQ and lead-capture assistants with human handoff.'],
    ['Business Automation', 'Practical workflows to reduce repetitive tasks.'],
    ['Content & Marketing', 'SEO content planning, website copy and campaign support.']
  ];
  const packages = [
    ['SEO Starter Audit', '₹999', 'One-time basic website review, priority issues and keyword opportunities.'],
    ['Local Growth', '₹4,999', 'Per month from · Local SEO review, on-page recommendations and progress summary.'],
    ['SEO Partner', '₹9,999', 'Per month from · SEO priorities, optimization support, content planning and reporting.']
  ];

  return <>
    <section className="hero">
      <small>STRATEGY · DESIGN · TECHNOLOGY</small>
      <h1>Make your next<br /><span>move count.</span></h1>
      <p>We help growing businesses get discovered, build a stronger online presence and work smarter with practical digital solutions.</p>
      <a className="button" href="#contact">Start a project ↗</a>
      <div className="tagline">INDIA · WORKING WORLDWIDE</div>
    </section>
    <section className="section" id="services">
      <small className="label">WHAT WE DO</small>
      <h2>Digital services for <span>real-world growth.</span></h2>
      <div className="grid">{services.map(([title, description]) =>
        <article className="card" key={title}><h3>{title}</h3><p>{description}</p></article>
      )}</div>
    </section>
    <section className="founder" id="about">
      <small>FOUNDER & OWNER</small>
      <div className="founderbox">
        <div className="monogram">B<span>G</span></div>
        <div>
          <h2>Baijnath Gupta</h2>
          <h3>Founder & Owner, FutureX AI</h3>
          <p>Building FutureX AI around a simple idea: make useful digital services more accessible to growing businesses. The studio focuses on practical SEO, clean web experiences and responsible use of AI and automation.</p>
          <p className="note">FutureX AI is an early-stage independent venture. Services are provided according to the agreed project scope.</p>
        </div>
      </div>
    </section>
    <section className="section" id="pricing">
      <small className="label">STARTING PACKAGES</small>
      <h2>Clear starting points.</h2>
      <div className="grid">{packages.map(([title, price, description]) =>
        <article className="card price" key={title}>
          <small>{title}</small><h3>{price} <i>from</i></h3><p>{description}</p>
        </article>
      )}</div>
      <p className="note">Indicative starting prices only. Final scope and fees are confirmed in writing. No ranking or traffic outcome is guaranteed.</p>
    </section>
    <section className="contact" id="contact">
      <div>
        <small>LET'S TALK</small><h2>What are you<br />building next?</h2>
        <p>Tell us about your business and what you'd like to improve.</p>
        <p className="note">Business email: replace-this@example.com</p>
      </div>
      <form onSubmit={send}>
        <label>Name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
        <label>Email<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
        <label>Service<select value={form.service} onChange={e => setForm({ ...form, service: e.target.value })}>
          {['SEO & Search Growth', 'Website Development', 'AI Chatbots', 'Business Automation', 'Content & Digital Marketing'].map(item => <option key={item}>{item}</option>)}
        </select></label>
        <label>Project details<textarea required rows="4" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></label>
        <button className="button">Send enquiry ↗</button><p className="status">{message}</p>
      </form>
    </section>
    <footer>© {new Date().getFullYear()} FutureX AI · Founded by Baijnath Gupta</footer>
  </>;
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    if (!supabase) { setMessage('Configure Supabase frontend environment variables first.'); return; }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else { onLogin(data.user); navigate('/admin'); }
  }

  return <main className="auth"><form onSubmit={submit}>
    <small className="label">PRIVATE ADMIN AREA</small><h2>Sign in</h2>
    <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
    <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
    <button className="button">Sign in</button><p>{message}</p><Link to="/">Back to website</Link>
  </form></main>;
}

function Admin({ user, logout }) {
  const [table, setTable] = useState('inquiries');
  const [rows, setRows] = useState([]);
  const [message, setMessage] = useState('Loading…');

  async function load() {
    if (!supabase) { setMessage('Supabase is not configured.'); return; }
    const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: false }).limit(100);
    if (error) { setRows([]); setMessage(error.message); }
    else { setRows(data || []); setMessage(data?.length ? '' : 'No records yet.'); }
  }

  useEffect(() => { load(); }, [table]);

  return <main className="dash">
    <aside>
      <h2>FutureX Admin</h2>
      {['inquiries', 'clients', 'projects', 'services', 'payments', 'seo_reports'].map(item =>
        <button key={item} className={table === item ? 'active' : ''} onClick={() => setTable(item)}>{item.replace('_', ' ')}</button>
      )}
      <button onClick={logout}>Sign out</button>
    </aside>
    <section>
      <small className="label">BUSINESS MANAGEMENT · {user?.email}</small><h1>{table.replace('_', ' ')}</h1>
      <div className="tablebox">
        {rows.length ? <div className="scroll"><table>
          <thead><tr>{Object.keys(rows[0]).slice(0, 7).map(key => <th key={key}>{key}</th>)}</tr></thead>
          <tbody>{rows.map((row, index) => <tr key={row.id || index}>
            {Object.keys(row).slice(0, 7).map(key => <td key={key}>{typeof row[key] === 'object' ? JSON.stringify(row[key]) : String(row[key] ?? '—').slice(0, 90)}</td>)}
          </tr>)}</tbody>
        </table></div> : <p>{message}</p>}
      </div>
      <button className="refresh" onClick={load}>Refresh ↻</button>
    </section>
  </main>;
}

export default function App() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user || null));
    return () => subscription.unsubscribe();
  }, []);
  async function logout() { await supabase?.auth.signOut(); setUser(null); }
  return <>
    <Header user={user} />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login onLogin={setUser} />} />
      <Route path="/admin" element={user ? <Admin user={user} logout={logout} /> : <Login onLogin={setUser} />} />
    </Routes>
  </>;
}
