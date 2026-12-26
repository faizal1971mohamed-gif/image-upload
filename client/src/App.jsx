import { useEffect, useState } from 'react';

const MAX = 2 * 1024 * 1024;

export default function App() {
  const [images, setImages] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [inputKey, setInputKey] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch('/api/images');
    if (!res.ok) throw new Error('Could not load images');
    setImages(await res.json());
  }
  useEffect(() => { load().catch((err) => setError(err.message)); }, []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function choose(e) {
    const chosen = e.target.files[0];
    setError('');
    if (!chosen) return;
    if (!chosen.type.startsWith('image/')) return setError('Please choose an image file');
    if (chosen.size > MAX) return setError('Image must be smaller than 2 MB');
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  }

  async function upload() {
    setBusy(true);
    setError('');
    try {
      const data = new FormData();
      data.append('image', file);
      const res = await fetch('/api/images', { method: 'POST', body: data });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || 'Upload failed');
      setFile(null);
      setPreview('');
      setInputKey(inputKey + 1);
      await load();
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  async function remove(id) {
    await fetch('/api/images/' + id, { method: 'DELETE' });
    load().catch((err) => setError(err.message));
  }

  return (
    <main>
      <div className="card">
        <h2>Image Upload</h2>
        {error && <p className="error">{error}</p>}
        <div className="row wrap">
          <input key={inputKey} type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={choose} />
          <button disabled={!file || busy} onClick={upload}>{busy ? 'Uploading...' : 'Upload'}</button>
        </div>
        {preview && (
          <div>
            <p className="muted">Preview (not uploaded yet)</p>
            <img className="preview" src={preview} alt="Preview" />
          </div>
        )}
        <h3>Uploaded images</h3>
        {images.length === 0 && <p className="muted">No images yet.</p>}
        <div className="gallery">
          {images.map((img) => (
            <figure key={img._id}>
              <img src={img.url} alt={img.originalName} />
              <figcaption>
                <span>{img.originalName}</span>
                <button className="danger" onClick={() => remove(img._id)}>Delete</button>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </main>
  );
}
