import mongoose from 'mongoose';
const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true },
  subscribed: { type: Boolean, default: false },
  paypalSubscriptionId: { type: String, default: null },
  trialStart: { type: Date, default: Date.now },
  name: { type: String, default: '' }
});
export default mongoose.models.User || mongoose.model('User', UserSchema);
