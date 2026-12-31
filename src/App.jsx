```jsx
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export default function App() {
  const [movies, setMovies] = useState([])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [isAdmin, setIsAdmin] = useState(window.location.hash === '#admin')
  const [form, setForm] = useState({ title: '', description: '', poster_url: '', video_url: '', category: 'Nollywood', is_top10: false })

  useEffect(() => {
    window.addEventListener('hashchange', () => setIsAdmin(window.location.hash === '#admin'))
    fetchMovies()
  }, [])

  async function fetchMovies() {
    const { data } = await supabase.from('movies').select('*').order('created_at', { ascending: false })
    setMovies(data || [])
  }

  async function publishMovie(e) {
    e.preventDefault()
    const { error } = await supabase.from('movies').insert([form])
    if (error) alert(error.message)
    else { alert('Published! ✅'); setForm({ title: '', description: '', poster_url: '', video_url: '', category: 'Nollywood', is_top10: false }); fetchMovies() }
  }

  async function deleteMovie(id) {
    if (!confirm('Delete this movie?')) return
    await supabase.from('movies').delete().eq('id', id)
    fetchMovies()
  }

  // ---------- ADMIN PAGE ----------
  if (isAdmin) {
    return (
      <div style={{ background: '#000', color: '#fff', minHeight: '100vh', padding: 20, fontFamily: 'sans-serif' }}>
        <h1>🎬 FaithFlix Admin</h1>
        <a href="#" style={{ color: '#e50914' }}>← Back to Home</a>
        <form onSubmit={publishMovie} style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 500, marginTop: 20 }}>
          <input required placeholder="Movie Title e.g. Silent Sentence" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={input} />
          <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={input} />
          <input required placeholder="Poster Image Link (paste image URL)" value={form.poster_url} onChange={e => setForm({ ...form, poster_url: e.target.value })} style={input} />
          <input required placeholder="Video Link (YouTube / MP4 link)" value={form.video_url} onChange={e => setForm({ ...form, video_url: e.target.value })} style={input} />
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={input}>
            <option>Nollywood</option><option>Hollywood</option><option>Series</option><option>Documentary</option>
          </select>
          <label><input type="checkbox" checked={form.is_top10} onChange={e => setForm({ ...form, is_top10: e.target.checked })} /> Show in Top 10</label>
          <button style={{ background: '#e50914', color: '#fff', padding: 12, border: 'none', borderRadius: 6, fontWeight: 'bold' }}>Publish Movie</button>
        </form>

        <h2 style={{ marginTop: 40 }}>Your Movies ({movies.length})</h2>
        {movies.map(m => (
          <div key={m.id} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
            <img src={m.poster_url} width={60} height={80} style={{ objectFit: 'cover' }} />
            <b style={{ flex: 1 }}>{m.title}</b>
            <button onClick={() => deleteMovie(m.id)} style={{ background: '#333', color: '#fff', padding: '6px 10px', border: 'none', borderRadius: 4 }}>Delete</button>
          </div>
        ))}
      </div>
    )
  }

  // ---------- HOME PAGE ----------
  const filtered = movies.filter(m => m.title.toLowerCase().includes(search.toLowerCase()))
  const top10 = movies.filter(m => m.is_top10)
  const hero = movies[0]

  return (
    <div style={{ background: '#000', color: '#fff', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 20px', alignItems: 'center', position: 'sticky', top: 0, width: '100%', boxSizing: 'border-box', background: 'linear-gradient(#000, transparent)', zIndex: 10 }}>
        <h1 style={{ color: '#e50914', margin: 0 }}>FAITHFLIX</h1>
        <input placeholder="🔍 Search movies..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: 8, borderRadius: 20, border: 'none', width: 160 }} />
      </div>

      {/* CONTENT */}
      <div style={{ paddingTop: 70 }}>
        {/* HERO */}
        {hero && !search && (
          <div style={{ height: '70vh', position: 'relative', display: 'flex', alignItems: 'flex-end' }}>
            <img src={hero.poster_url} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
            <div style={{ position: 'relative', padding: 25 }}>
              <h1 style={{ fontSize: 42, margin: 0 }}>{hero.title}</h1>
              <p style={{ maxWidth: 500 }}>{hero.description}</p>
              <button onClick={() => setSelected(hero)} style={btnWhite}>▶ Play</button>
              <button onClick={() => setSelected(hero)} style={btnGrey}>More Info</button>
            </div>
          </div>
        )}

        {/* ROWS */}
        <div style={{ padding: 20 }}>
          {search ? <h2>Results for "{search}"</h2> : <>
            {top10.length > 0 && <><h2>🔥 Top 10 Today</h2><Row movies={top10} onClick={setSelected} /></>}
            <h2>🎬 All Movies</h2>
          </>}
          <Row movies={search ? filtered : movies} onClick={setSelected} />
          {movies.length === 0 && <p style={{ color: '#aaa' }}>No movies yet. Go to Admin to publish your first movie.<br />Admin link: add <b>#admin</b> to your site URL, e.g. yoursite.netlify.app/#admin</p>}
        </div>
      </div>

      {/* VIDEO PLAYER POPUP */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 99, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 15 }} onClick={() => setSelected(null)}>
          <div style={{ width: '100%', maxWidth: 800, background: '#111', borderRadius: 10, padding: 15 }} onClick={e => e.stopPropagation()}>
            <h2>{selected.title}</h2>
            <p>{selected.description}</p>
            {selected.video_url?.includes('youtube') || selected.video_url?.includes('youtu.be') ? (
              <iframe width="100%" height="400" src={selected.video_url.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')} allowFullScreen style={{ border: 'none' }}></iframe>
            ) : (
              <video controls autoPlay src={selected.video_url} style={{ width: '100%' }}></video>
            )}
            <button onClick={() => setSelected(null)} style={{ marginTop: 10, background: '#e50914', color: '#fff', padding: '10px 20px', border: 'none', borderRadius: 6 }}>Close</button>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ movies, onClick }) {
  return <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 10 }}>
    {movies.map(m => (
      <img key={m.id} src={m.poster_url} alt={m.title} onClick={() => onClick(m)} title={m.title}
        style={{ width: 150, height: 220, objectFit: 'cover', borderRadius: 8, cursor: 'pointer', flexShrink: 0 }} />
    ))}
  </div>
}

const input = { padding: 12, borderRadius: 6, border: '1px solid #333', background: '#111', color: '#fff' }
const btnWhite = { background: '#fff', color: '#000', padding: '10px 22px', border: 'none', borderRadius: 4, fontWeight: 'bold', marginRight: 10 }
const btnGrey = { background: '#555', color: '#fff', padding: '10px 22px', border: 'none', borderRadius: 4, fontWeight: 'bold' }
```
