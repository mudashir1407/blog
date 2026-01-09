const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/* ===== Reply Schema ===== */
const replySchema = new Schema({
  text: { type: String, required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true }
}, { timestamps: true });

/* ===== Comment Schema ===== */
const commentSchema = new Schema({
  text: { type: String, required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  replies: { type: [replySchema], default: [] }
}, { timestamps: true });

/* ===== Blog Schema ===== */
const blogSchema = new Schema({
  title: { type: String, required: true },
  snippet: { type: String, required: true },
  body: { type: String, required: true },
  image: { type: String, default: '/default-image.jpg' },
  likes: { type: Number, default: 0 },
  comments: { type: [commentSchema], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('Blog', blogSchema);
