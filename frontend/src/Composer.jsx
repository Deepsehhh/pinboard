import { useRef, useState } from 'react';
import { api } from './api';

// Shrink photos in the browser so they stay small in MongoDB
async function shrink(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export default function Composer({ user, onPosted, onExpired }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const picker = useRef();

  async function pick(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setImage(await shrink(file));
      setError('');
    } catch {
      setError('Could not read that image.');
    }
    e.target.value = '';
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      onPosted(await api('/posts', { text, image }, user.token));
      setText('');
      setImage('');
      setError('');
    } catch (err) {
      err.status === 401 ? onExpired() : setError(err.message);
    }
    setBusy(false);
  }

  return (
    <form className="box" onSubmit={submit}>
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength="1000"
        placeholder={`What's up, ${user.username}?`} aria-label="Post text" />
      {image && <>
        <img src={image} alt="Selected" />
        <button type="button" className="link" onClick={() => setImage('')}>Remove photo</button>
      </>}
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button type="button" className="link" onClick={() => picker.current.click()}>Add photo</button>
        <input ref={picker} type="file" accept="image/*" onChange={pick} hidden />
        <button disabled={busy || (!text.trim() && !image)}>{busy ? 'Posting…' : 'Post'}</button>
      </div>
    </form>
  );
}
