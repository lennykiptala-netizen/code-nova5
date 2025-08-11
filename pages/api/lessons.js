import { connect } from '../../lib/mongoose'
import Lesson from '../../models/Lesson'

export default async function handler(req, res) {
  await connect()
  if (req.method === 'GET') {
    const lessons = await Lesson.find().limit(50).sort({ createdAt: 1 })
    return res.json({ lessons })
  } else if (req.method === 'POST' && req.body.action === 'seed') {
    const count = await Lesson.countDocuments()
    if (count > 0) return res.json({ seeded: false, count })
    const data = [
      { title: 'Introduction to Programming', content: 'Variables, types, I/O', slug: 'intro' },
      { title: 'JavaScript Basics', content: 'Functions, arrays, DOM', slug: 'js-basics' },
      { title: 'Python Basics', content: 'Control flow, functions', slug: 'py-basics' }
    ]
    await Lesson.insertMany(data)
    return res.json({ seeded: true })
  } else {
    res.status(405).json({ error: 'method not allowed' })
  }
}
