import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Post } from './models.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '3mb' }));

// Sends async errors to the error handler at the bottom
const safe = (fn) => (req, res, next) => fn(req, res).catch(next);
const fail = (res, message, code = 400) => res.status(code).json({ message });
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const session = (user) => ({
  username: user.username,
  token: jwt.sign({ username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' }),
});

function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    req.username = jwt.verify(token, process.env.JWT_SECRET).username;
    next();
  } catch {
    fail(res, 'Please log in again.', 401);
  }
}

app.post('/api/signup', safe(async (req, res) => {
  const username = str(req.body.username);
  const email = str(req.body.email).toLowerCase();
  const password = str(req.body.password);
  if (!username || !email.includes('@') || password.length < 6)
    return fail(res, 'Enter a name, a valid email and a password of 6+ characters.');
  if (await User.findOne({ $or: [{ email }, { username }] }))
    return fail(res, 'That email or username is already taken.');
  const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
}));

app.post('/api/login', safe(async (req, res) => {
  const user = await User.findOne({ email: str(req.body.email).toLowerCase() });
  if (!user || !(await bcrypt.compare(str(req.body.password), user.password)))
    return fail(res, 'Wrong email or password.');
  res.json(session(user));
}));

app.get('/api/posts', safe(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = 5;
  const posts = await Post.find().sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit);
  res.json({ posts, hasMore: page * limit < (await Post.countDocuments()) });
}));

app.post('/api/posts', auth, safe(async (req, res) => {
  const text = str(req.body.text);
  const image = str(req.body.image);
  if (!text && !image) return fail(res, 'Write something or add a photo.');
  if (image && !image.startsWith('data:image/')) return fail(res, 'That file is not an image.');
  res.status(201).json(await Post.create({ username: req.username, text, image }));
}));

app.post('/api/posts/:id/like', auth, safe(async (req, res) => {
  const { id } = req.params;
  const liked = await Post.exists({ _id: id, likes: req.username });
  const change = liked ? { $pull: { likes: req.username } } : { $addToSet: { likes: req.username } };
  const post = await Post.findByIdAndUpdate(id, change, { new: true });
  post ? res.json(post) : fail(res, 'Post not found.', 404);
}));

app.post('/api/posts/:id/comments', auth, safe(async (req, res) => {
  const text = str(req.body.text).slice(0, 300);
  if (!text) return fail(res, 'Comment is empty.');
  const post = await Post.findByIdAndUpdate(
    req.params.id, { $push: { comments: { username: req.username, text } } }, { new: true });
  post ? res.json(post) : fail(res, 'Post not found.', 404);
}));

app.use((err, req, res, next) => {
  console.error(err);
  fail(res, 'Something went wrong. Try again.', 500);
});

await mongoose.connect(process.env.MONGO_URI);
app.listen(process.env.PORT || 5000, () => console.log('API running'));
