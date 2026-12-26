import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
}, { timestamps: true }));

// Likes and comments live inside the post, so we only need two collections
export const Post = model('Post', new Schema({
  username: String,
  text: { type: String, default: '', maxlength: 1000 },
  image: { type: String, default: '' }, // small base64 picture
  likes: [String], // usernames
  comments: [{ username: String, text: String, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true }));
