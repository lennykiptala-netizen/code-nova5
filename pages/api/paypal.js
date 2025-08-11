import { connect } from '../../lib/mongoose'
import User from '../../models/User'
const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID || ''
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET || ''
const PAYPAL_PLAN_ID = process.env.PAYPAL_PLAN_ID || ''
const PAYPAL_BASE = process.env.PAYPAL_ENV === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com'

async function getAccessToken() {
  const auth = Buffer.from(PAYPAL_CLIENT_ID + ':' + PAYPAL_CLIENT_SECRET).toString('base64')
  const r = await fetch(PAYPAL_BASE + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + auth, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials'
  })
  const j = await r.json()
  return j.access_token
}

export default async function handler(req, res) {
  await connect()
  if (req.method === 'GET') {
    // return public config to frontend
    return res.json({ clientId: PAYPAL_CLIENT_ID, planId: PAYPAL_PLAN_ID })
  } else if (req.method === 'POST' && req.body.action === 'verify') {
    const { subscriptionID, userId } = req.body
    if (!subscriptionID) return res.status(400).json({ error: 'missing subscriptionID' })
    try {
      const token = await getAccessToken()
      const r = await fetch(PAYPAL_BASE + '/v1/billing/subscriptions/' + subscriptionID, {
        method: 'GET',
        headers: { Authorization: 'Bearer ' + token }
      })
      const sub = await r.json()
      if (sub && sub.status && (sub.status === 'ACTIVE' || sub.status === 'APPROVAL_PENDING' || sub.status === 'APPROVED')) {
        if (userId) await User.findByIdAndUpdate(userId, { subscribed: true, paypalSubscriptionId: subscriptionID })
        return res.json({ ok: true, subscription: sub })
      } else {
        return res.status(400).json({ ok: false, subscription: sub })
      }
    } catch (err) {
      return res.status(500).json({ error: 'server error', detail: String(err) })
    }
  } else if (req.method === 'POST' && req.body.action === 'webhook') {
    // Basic webhook stub (for Vercel, PayPal will POST here). For production verify signature.
    console.log('WEBHOOK RECEIVED', req.body)
    const eventType = req.body.event_type
    if (eventType && (eventType.startsWith('BILLING.SUBSCRIPTION'))) {
      // update subscription status if possible
      const sub = req.body.resource
      const subId = sub.id || sub.subscription_id
      if (subId) {
        if (eventType === 'BILLING.SUBSCRIPTION.CANCELLED' || eventType === 'BILLING.SUBSCRIPTION.SUSPENDED' || eventType === 'BILLING.SUBSCRIPTION.EXPIRED') {
          await User.findOneAndUpdate({ paypalSubscriptionId: subId }, { subscribed: false })
        } else {
          await User.findOneAndUpdate({ paypalSubscriptionId: subId }, { subscribed: true })
        }
      }
    }
    return res.json({ received: true })
  } else {
    res.status(405).json({ error: 'method not allowed' })
  }
}
