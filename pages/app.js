import { useEffect, useRef, useState } from 'react'
import axios from 'axios'

export default function AppPage(){
  const [lessons, setLessons] = useState([])
  const [user, setUser] = useState(null)
  const paypalRef = useRef(null)

  useEffect(()=> {
    axios.get('/api/lessons').then(r=> setLessons(r.data.lessons)).catch(()=>{})
    const token = localStorage.getItem('token')
    if (token) { axios.get('/api/auth/me', { headers: { Authorization: 'Bearer ' + token }}).then(r=> setUser(r.data.user)).catch(()=>{}) }
    // fetch paypal config and load sdk
    axios.get('/api/paypal/config').then(r=> {
      const cid = r.data.clientId
      if (cid) {
        const s = document.createElement('script')
        s.src = `https://www.paypal.com/sdk/js?client-id=${cid}&vault=true`
        s.async = true; document.body.appendChild(s)
      }
    }).catch(()=>{})
  },[])

  useEffect(()=> {
    if (typeof window !== 'undefined' && window.paypal && user) {
      // render button
      const planId = process.env.NEXT_PUBLIC_PAYPAL_PLAN_ID || null
      axios.get('/api/paypal/config').then(r=> {
        const pid = r.data.planId
        if (!pid) return
        try {
          window.paypal.Buttons({
            createSubscription: function(data, actions) {
              return actions.subscription.create({ 'plan_id': pid })
            },
            onApprove: function(data) {
              axios.post('/api/paypal/verify-subscription', { subscriptionID: data.subscriptionID, userId: user._id }).then(()=> {
                alert('Subscription successful! Refreshing...'); window.location.reload()
              }).catch(()=> alert('Verification failed'))
            }
          }).render('#paypal-buttons')
        } catch (err) { console.error(err) }
      })
    }
  }, [user])

  return (
    <div style={{ padding: 24 }}>
      <h1>CodeNova App</h1>
      <div style={{ display:'flex', gap:20 }}>
        <div style={{ width: '30%' }}>
          <h3>Lessons</h3>
          <ul>{lessons.map(l=> <li key={l._id}>{l.title}</li>)}</ul>
        </div>
        <div style={{ flex:1 }}>
          <h3>Subscription</h3>
          <div id="paypal-buttons"></div>
        </div>
      </div>
    </div>
  )
}
