import Link from 'next/link'
import { useEffect, useState } from 'react'
import axios from 'axios'

export default function Home() {
  const [lessons, setLessons] = useState([])
  const [user, setUser] = useState(null)

  useEffect(()=> {
    axios.get('/api/lessons').then(r=> setLessons(r.data.lessons)).catch(()=>{})
    const token = localStorage.getItem('token')
    if (token) {
      axios.get('/api/auth/me', { headers: { Authorization: 'Bearer ' + token }}).then(r=> setUser(r.data.user)).catch(()=>{})
    }
  },[])

  return (
    <div style={{ padding: 24, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <header style={{ display:'flex', justifyContent:'space-between' }}>
        <h1>CodeNova — Next.js</h1>
        <div>{user ? `Signed in: ${user.email}` : 'Not signed in'}</div>
      </header>

      <section style={{ marginTop:20 }}>
        <h2>Lessons</h2>
        <ul>
          {lessons.map(l=> <li key={l._id}><strong>{l.title}</strong> — {l.content}</li>)}
        </ul>
      </section>

      <section style={{ marginTop:20 }}>
        <Link href="/app"><a>Open App</a></Link>
      </section>
    </div>
  )
}
