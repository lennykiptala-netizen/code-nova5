import mongoose from 'mongoose';
const LessonSchema = new mongoose.Schema({
  title: String,
  content: String,
  slug: String,
  createdAt: { type: Date, default: Date.now }
});
export default mongoose.models.Lesson || mongoose.model('Lesson', LessonSchema);
