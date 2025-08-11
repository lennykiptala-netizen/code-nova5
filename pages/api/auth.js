import { connect } from '../../lib/mongoose'
import User from '../../models/User'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'replace_me'

export default async function handler(req, res) {
  await connect()
  const { method } = req
  if (method === 'POST' && req.body.action === 'register') {
    const { email, password, name } = req.body
    if (!email || !password) return res.status(400).json({ error: 'email & password required' })
    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ error: 'user exists' })
    const hash = await bcrypt.hash(password, 10)
    const user = new User({ email, passwordHash: hash, name })
    await user.save()
    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '30d' })
    return res.json({ token, user: { email: user.email, name: user.name, subscribed: user.subscribed, _id: user._id } })
  } else if (method === 'POST' && req.body.action === 'login') {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user) return res.status(400).json({ error: 'invalid credentials' })
    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) return res.status(400).json({ error: 'invalid credentials' })
    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '30d' })
    return res.json({ token, user: { email: user.email, name: user.name, subscribed: user.subscribed, _id: user._id } })
  } else if (method === 'GET') {
    const auth = req.headers.authorization
    if (!auth) return res.status(401).json({ error: 'no auth' })
    const token = auth.split(' ')[1]
    try {
      const data = jwt.verify(token, JWT_SECRET)
      const user = await User.findById(data.id).select('-passwordHash')
      if (!user) return res.status(404).json({ error: 'not found' })
      return res.json({ user })
    } catch (err) {
      return res.status(401).json({ error: 'invalid token' })
    }
  } else {
    res.status(405).json({ error: 'method not allowed' })
  }
}
