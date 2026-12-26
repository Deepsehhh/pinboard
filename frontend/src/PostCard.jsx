import { useState } from 'react';
import { api } from './api';

const colors = ['#c8352b', '#1f6f5c', '#2b50aa', '#b7791f', '#7a3e8e'];
const colorFor = (name) => colors[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % colors.length];

export default function PostCard({ post, user, onChange, onExpired }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const liked = user && post.likes.includes(user.username);
  const handle = (err) => (err.status === 401 ? onExpired() : setError(err.message));

  async function like() {
    if (!user) return setError('Log in to like posts.');
    setBusy(true);
    setError('');
    // update the screen first, undo if the server says no
    const likes = liked ? post.likes.filter((n) => n !== user.username) : [...post.likes, user.username];
    onChange({ ...post, likes });
    try {
      onChange(await api(`/posts/${post._id}/like`, {}, user.token));
    } catch (err) {
      onChange(post);
      handle(err);
    }
    setBusy(false);
  }

  async function comment(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      onChange(await api(`/posts/${post._id}/comments`, { text }, user.token));
      setText('');
      setError('');
    } catch (err) {
      handle(err);
    }
    setBusy(false);
  }

  return (
    <article style={{ '--pin': colorFor(post.username) }}>
      <h3>{post.username}</h3>
      <time>{new Date(post.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</time>
      {post.text && <p className="body">{post.text}</p>}
      {post.image && <img src={post.image} alt={`Posted by ${post.username}`} />}
      <div className="row">
        <button className={liked ? 'stamp on' : 'stamp'} onClick={like} disabled={busy} aria-pressed={!!liked}>
          {liked ? '♥' : '♡'} {post.likes.length} {post.likes.length === 1 ? 'like' : 'likes'}
        </button>
        <button className="link" onClick={() => setOpen(!open)} aria-expanded={open}>
          {post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}
        </button>
      </div>
      {post.likes.length > 0 && <small>Liked by {post.likes.join(', ')}</small>}
      {error && <p className="error">{error}</p>}
      {open && <section>
        {post.comments.map((c) => <p key={c._id}><b>{c.username}</b> {c.text}</p>)}
        {user
          ? <form className="row" onSubmit={comment}>
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength="300"
                placeholder="Write a comment" aria-label="Comment" />
              <button disabled={busy}>Send</button>
            </form>
          : <p>Log in to comment.</p>}
      </section>}
    </article>
  );
}
