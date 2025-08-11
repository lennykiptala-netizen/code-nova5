import mongoose from 'mongoose';
let cached = global.mongoose
if (!cached) cached = global.mongoose = { conn: null, promise: null }

export async function connect() {
  if (cached.conn) return cached.conn
  if (!cached.promise) {
    const opts = { bufferCommands: false }
    cached.promise = mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/codenova', opts).then(m => m)
  }
  cached.conn = await cached.promise
  return cached.conn
}
