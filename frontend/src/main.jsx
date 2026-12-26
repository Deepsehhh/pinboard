import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api';
import Auth from './Auth';
import Composer from './Composer';
import PostCard from './PostCard';
import './styles.css';

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState('Loading posts…');

  async function load(next) {
    try {
      const data = await api(`/posts?page=${next}`);
      // skip posts already shown (new posts shift the pages)
      setPosts((old) => [...old, ...data.posts.filter((p) => !old.some((o) => o._id === p._id))]);
      setPage(next);
      setHasMore(data.hasMore);
      setStatus('');
    } catch {
      setStatus('Could not load posts. The server may be waking up, so refresh in a minute.');
    }
  }
  useEffect(() => { load(1); }, []);

  function signIn(data) {
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
  }
  function signOut() {
    localStorage.removeItem('user');
    setUser(null);
  }
  const update = (post) => setPosts((old) => old.map((p) => (p._id === post._id ? post : p)));

  return (
    <main>
      <header>
        <h1>Pinboard</h1>
        {user && <button className="link" onClick={signOut}>Log out {user.username}</button>}
      </header>
      {user
        ? <Composer user={user} onPosted={(p) => setPosts((old) => [p, ...old])} onExpired={signOut} />
        : <Auth onDone={signIn} />}
      {status && <p className="note">{status}</p>}
      {!status && !posts.length && <p className="note">Nothing pinned yet. Be the first.</p>}
      {posts.map((p) => <PostCard key={p._id} post={p} user={user} onChange={update} onExpired={signOut} />)}
      {hasMore && <button className="more" onClick={() => load(page + 1)}>Show older posts</button>}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
