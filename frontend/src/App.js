import React, { useEffect, useState, useRef } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import Papa from 'papaparse';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL !== undefined
  ? process.env.REACT_APP_API_URL
  : (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:4000');

function randomSeed() {
  return Math.floor(Math.random() * 10000000).toString();
}

function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

function BookTable({ books, onExpand, expandedIndex }) {
  return (
    <table className="book-table">
      <thead>
        <tr>
          <th style={{ width: 36, textAlign: 'center' }}></th>
          <th style={{ width: 50 }}>#</th>
          <th style={{ width: 140 }}>ISBN</th>
          <th>Title</th>
          <th>Authors</th>
          <th>Publisher</th>
          <th style={{ width: 90 }}>Likes</th>
          <th style={{ width: 90 }}>Reviews</th>
        </tr>
      </thead>
      <tbody>
        {books.map((book, idx) => (
          <React.Fragment key={book.index}>
            <tr
              className={`book-row${expandedIndex === idx ? ' selected' : ''}`}
              onClick={() => onExpand(idx)}
            >
              <td style={{ width: 36, textAlign: 'center' }}>
                {expandedIndex === idx ? (
                  <span style={{ fontSize: '1.1em', color: '#1976d2' }}>&#9650;</span>
                ) : (
                  <span style={{ fontSize: '1.1em', color: '#888' }}>&#9660;</span>
                )}
              </td>
              <td>{book.index}</td>
              <td><span className="isbn-text">{book.isbn}</span></td>
              <td>{book.title}</td>
              <td>{book.authors.join(', ')}</td>
              <td>{book.publisher}</td>
              <td><span className="likes-badge">{book.likes}</span></td>
              <td>{book.reviews.length}</td>
            </tr>
            {expandedIndex === idx && (
              <tr className="book-details">
                <td colSpan={8}>
                  <BookDetails book={book} />
                </td>
              </tr>
            )}
          </React.Fragment>
        ))}
      </tbody>
    </table>
  );
}

function BookDetails({ book }) {
  const [coverUrl, setCoverUrl] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
    setCoverUrl(`${API_URL}/cover?title=${encodeURIComponent(book.title)}&author=${encodeURIComponent(book.authors[0] || '')}`);
  }, [book]);

  return (
    <div className="details-container">
      {imgError ? (
        <div className="cover-fallback">
          <span style={{ fontSize: '2rem' }}>📖</span>
          <span style={{ fontSize: '0.72rem', color: '#888', marginTop: 4 }}>No Cover</span>
        </div>
      ) : (
        <img
          src={coverUrl}
          alt="cover"
          width={80}
          height={120}
          style={{ marginRight: 16 }}
          onError={() => setImgError(true)}
        />
      )}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '1.25em', fontWeight: 600, marginBottom: 2 }}>
          {book.title} <span style={{ color: '#888', fontWeight: 400, fontSize: '0.95em' }}>Paperback</span>
        </div>
        <div style={{ marginBottom: 2 }}>
          <span style={{ fontStyle: 'italic', fontWeight: 500 }}>by {book.authors[0]}</span>
        </div>
        <div style={{ color: '#888', fontSize: '0.98em', marginBottom: 8 }}>{book.publisher}</div>
        <div className="likes-badge" style={{ marginBottom: 8 }}>{book.likes} Likes</div>
        <div style={{ fontWeight: 600, marginBottom: 4 }}>Review</div>
        <ul style={{ margin: 0, paddingLeft: 18 }}>
          {book.reviews.length === 0 && <li style={{ color: '#888' }}>No reviews</li>}
          {book.reviews.map((r, i) => (
            <li key={i} style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 500 }}>{r.text}</span>
              <br />
              <span style={{ color: '#1976d2', fontWeight: 500 }}>&mdash; {r.author}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Controls({
  locales, locale, setLocale,
  seed, setSeed,
  avgLikes, setAvgLikes,
  avgReviews, setAvgReviews,
  onRandomSeed, onExport,
  booksCount
}) {
  return (
    <div className="controls">
      <label>
        Language
        <select className="language-selector" value={locale} onChange={e => setLocale(e.target.value)}>
          {locales.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
        </select>
      </label>
      <label>
        Seed
        <input value={seed} onChange={e => setSeed(e.target.value.replace(/\D/g, ''))} type="text" />
        <button onClick={onRandomSeed} title="Randomize seed">&#128256;</button>
      </label>
      <label>
        Likes
        <input type="range" min={0} max={10} step={0.1} value={avgLikes} onChange={e => setAvgLikes(e.target.value)} />
        <span>{avgLikes}</span>
      </label>
      <label>
        Review
        <input
          type="number"
          min="0"
          max="10"
          step="0.1"
          value={avgReviews}
          onChange={e => setAvgReviews(e.target.value)}
          style={{ width: '70px' }}
        />
      </label>

      <button
        className="export-btn"
        onClick={onExport}
        disabled={booksCount === 0}
        title={booksCount === 0 ? 'No books loaded to export' : 'Export loaded books to CSV'}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span>Export to CSV</span>
      </button>
    </div>
  );
}

function App() {
  const [locales, setLocales] = useState([]);
  const [locale, setLocale] = useState('en');
  const [seed, setSeed] = useState('42');
  const [avgLikes, setAvgLikes] = useState('3.7');
  const [avgReviews, setAvgReviews] = useState('4.7');
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [error, setError] = useState(null);
  const pageSize = 20;
  const loadingRef = useRef(false);

  const debouncedSeed = useDebounce(seed, 300);
  const debouncedAvgReviews = useDebounce(avgReviews, 300);

  const fetchBooks = (pageToFetch, reset = false) => {
    if (loadingRef.current && !reset) return;
    loadingRef.current = true;
    setError(null);

    const controller = new AbortController();
    const signal = controller.signal;

    fetch(`${API_URL}/books?locale=${locale}&seed=${debouncedSeed}&avgLikes=${avgLikes}&avgReviews=${debouncedAvgReviews}&page=${pageToFetch}&pageSize=${pageSize}`, { signal })
      .then(r => {
        if (!r.ok) {
          throw new Error(`Server returned status ${r.status}`);
        }
        return r.json();
      })
      .then(data => {
        setBooks(prev => reset ? data.books : [...prev, ...data.books]);
        setHasMore(data.books.length > 0);
        setPage(pageToFetch + 1);
        setError(null);
        loadingRef.current = false;
      }).catch(err => {
        if (err.name === 'AbortError') {
          console.log('Fetch aborted');
        } else {
          console.error('Fetch error:', err);
          setError('Failed to fetch');
        }
        loadingRef.current = false;
      });

    return () => controller.abort();
  };

  useEffect(() => {
    fetch(`${API_URL}/locales`)
      .then(r => r.json())
      .then(setLocales)
      .catch(err => console.error('Failed to load locales:', err));
  }, []);

  useEffect(() => {
    setBooks([]);
    setPage(1);
    setHasMore(true);
    setExpandedIndex(null);
    const cleanup = fetchBooks(1, true);
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, debouncedSeed, avgLikes, debouncedAvgReviews]);

  function handleExpand(idx) {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  }

  function handleExportCSV() {
    if (books.length === 0) return;
    const csv = Papa.unparse(books.map(b => ({
      Index: b.index,
      ISBN: b.isbn,
      Title: b.title,
      Authors: b.authors.join('; '),
      Publisher: b.publisher,
      Likes: b.likes,
      Reviews: b.reviews.length
    })));
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}`;
    a.download = `bookstore-data_${timestamp}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="App">
      <h1>Bookstore Data Generator</h1>

      <Controls
        locales={locales}
        locale={locale}
        setLocale={setLocale}
        seed={seed}
        setSeed={setSeed}
        avgLikes={avgLikes}
        setAvgLikes={setAvgLikes}
        avgReviews={avgReviews}
        setAvgReviews={setAvgReviews}
        onRandomSeed={() => setSeed(randomSeed())}
        onExport={handleExportCSV}
        booksCount={books.length}
      />

      {/* Floating Minimal Toast on error */}
      {error && (
        <div className="toast-pill" role="alert">
          <span className="toast-dot"></span>
          <span className="toast-text">Failed to fetch</span>
          <button
            className="toast-retry-btn"
            onClick={() => fetchBooks(page, books.length === 0)}
          >
            Retry
          </button>
          <button
            className="toast-close-btn"
            onClick={() => setError(null)}
            title="Dismiss"
          >
            &times;
          </button>
        </div>
      )}

      <InfiniteScroll
        dataLength={books.length}
        next={() => fetchBooks(page)}
        hasMore={hasMore}
        loader={
          <div className="loader-container">
            <div className="spinner"></div>
            <span>Loading...</span>
          </div>
        }
        scrollThreshold={0.95}
      >
        <BookTable books={books} onExpand={handleExpand} expandedIndex={expandedIndex} />
      </InfiniteScroll>
    </div>
  );
}

export default App;
