import React, { useState, useEffect } from 'react';
import BookForm, { genres } from './components/BookForm';
import * as booksApi from './api/books';
import * as authorsApi from './api/authors';

export default function App() {
    const [books, setBooks] = useState([]);
    const [authors, setAuthors] = useState([]);
    const [stats, setStats] = useState(null);

    const [filters, setFilters] = useState({
        q: '',
        genre: '',
        read: '',
        author: '',
        tag: '',
        sort: 'createdAt',
        order: 'asc',
        page: 1,
        limit: 10
    });

    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [listError, setListError] = useState('');

    const [revision, setRevision] = useState(0);
    const [editing, setEditing] = useState(null);
    const [formKey, setFormKey] = useState(0);
    const [name, setName] = useState('');
    const [born, setBorn] = useState('');

    useEffect(() => {
        let active = true;

        Promise.all([
            authorsApi.listAuthors(),
            booksApi.stats()
        ])
            .then(([a, s]) => {
                if (active) {
                    setAuthors(a.data);
                    setStats(s.data);
                }
            })
            .catch(e => {
                if (active) {
                    setError(e.message);
                }
            });

        return () => {
            active = false;
        };
    }, [revision]);

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setListError('');

        booksApi.listBooks(filters, controller.signal)
            .then(({ data, total }) => {
                if (controller.signal.aborted) {
                    return;
                }

                if (!data.length && filters.page > 1) {
                    setFilters(old => ({
                        ...old,
                        page: Math.max(1, Math.ceil(total / old.limit))
                    }));

                    return;
                }

                setBooks(data);
                setTotal(total);
            })
            .catch(e => {
                if (!controller.signal.aborted) {
                    setListError(e.message);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [filters, revision]);

    const filter = (key, value) => {
        setFilters(old => ({
            ...old,
            [key]: value,
            page: 1
        }));
    };

    async function change(action, after) {
        setBusy(true);
        setError('');

        try {
            await action();
            after?.();
            setRevision(old => old + 1);
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }

    function save(body) {
        change(
            () => editing
                ? booksApi.editBook(editing.id, body)
                : booksApi.addBook(body),
            () => {
                setEditing(null);
                setFormKey(old => old + 1);
            }
        );
    }

    return (
        <main>
            <h1>Reading List</h1>

            {error && (
                <p role="alert" className="error">
                    {error}
                </p>
            )}

            {stats && (
                <section>
                    <h2>Statistics</h2>

                    <p>
                        Total: {stats.total} | Read: {stats.read} |
                        Unread: {stats.unread} |
                        Average rating: {stats.averageRating ?? 'None'}
                    </p>

                    <p>
                        {Object.entries(stats.byGenre)
                            .map(([g, n]) => `${g}: ${n}`)
                            .join(' | ')}
                    </p>
                </section>
            )}

            <section>
                <h2>Authors</h2>

                <form
                    onSubmit={e => {
                        e.preventDefault();

                        change(
                            () => authorsApi.addAuthor({
                                name,
                                ...(born ? { born: Number(born) } : {})
                            }),
                            () => {
                                setName('');
                                setBorn('');
                            }
                        );
                    }}
                >
                    <label>
                        Name
                        <input
                            required
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />
                    </label>

                    <label>
                        Birth year
                        <input
                            type="number"
                            value={born}
                            onChange={e => setBorn(e.target.value)}
                        />
                    </label>

                    <button disabled={busy}>
                        Add author
                    </button>
                </form>

                {authors.map(a => (
                    <p key={a.id}>
                        {a.name}

                        <button
                            disabled={busy}
                            onClick={() => change(
                                () => authorsApi.deleteAuthor(a.id),
                                () => {
                                    if (filters.author === a.id) {
                                        filter('author', '');
                                    }
                                }
                            )}
                        >
                            Delete author
                        </button>
                    </p>
                ))}
            </section>

            <section>
                <BookForm
                    key={formKey}
                    book={editing}
                    authors={authors}
                    busy={busy}
                    onSave={save}
                    onCancel={() => {
                        setEditing(null);
                        setFormKey(old => old + 1);
                    }}
                />
            </section>

            <section>
                <h2>Books</h2>

                <div className="filters">
                    <label>
                        Search
                        <input
                            value={filters.q}
                            onChange={e => filter('q', e.target.value)}
                        />
                    </label>

                    <label>
                        Genre
                        <select
                            value={filters.genre}
                            onChange={e => filter('genre', e.target.value)}
                        >
                            <option value="">All</option>

                            {genres.map(g => (
                                <option key={g}>{g}</option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Status
                        <select
                            value={filters.read}
                            onChange={e => filter('read', e.target.value)}
                        >
                            <option value="">All</option>
                            <option value="true">Read</option>
                            <option value="false">Unread</option>
                        </select>
                    </label>

                    <label>
                        Author
                        <select
                            value={filters.author}
                            onChange={e => filter('author', e.target.value)}
                        >
                            <option value="">All</option>

                            {authors.map(a => (
                                <option key={a.id} value={a.id}>
                                    {a.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Tag
                        <input
                            value={filters.tag}
                            onChange={e => filter('tag', e.target.value)}
                        />
                    </label>

                    <label>
                        Sort
                        <select
                            value={filters.sort}
                            onChange={e => filter('sort', e.target.value)}
                        >
                            {['createdAt', 'title', 'year', 'rating'].map(s => (
                                <option key={s}>{s}</option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Order
                        <select
                            value={filters.order}
                            onChange={e => filter('order', e.target.value)}
                        >
                            <option value="asc">Ascending</option>
                            <option value="desc">Descending</option>
                        </select>
                    </label>
                </div>

                {loading ? (
                    <p>Loading...</p>
                ) : listError ? (
                    <p role="alert" className="error">
                        {listError}
                    </p>
                ) : !books.length ? (
                    <p>No books found.</p>
                ) : (
                    books.map(b => (
                        <article key={b.id}>
                            <h3>{b.title}</h3>

                            <p>
                                {b.author?.name || 'Unknown author'} ·
                                {b.year} · {b.genre}
                            </p>

                            <p>
                                {b.read ? 'Read' : 'Unread'} |
                                Rating: {b.rating ?? 'None'} |
                                Tags: {b.tags.join(', ') || 'None'}
                            </p>

                            <button
                                disabled={busy}
                                onClick={() => {
                                    setEditing(b);
                                    setFormKey(old => old + 1);
                                }}
                            >
                                Edit
                            </button>

                            <button
                                disabled={busy}
                                onClick={() => change(
                                    () => booksApi.editBook(b.id, {
                                        read: !b.read,
                                        ...(b.read ? { rating: null } : {})
                                    })
                                )}
                            >
                                {b.read ? 'Mark unread' : 'Mark read'}
                            </button>

                            <label>
                                Rating
                                <select
                                    disabled={busy || !b.read}
                                    value={b.rating ?? ''}
                                    onChange={e => change(
                                        () => booksApi.editBook(b.id, {
                                            rating: e.target.value === ''
                                                ? null
                                                : Number(e.target.value)
                                        })
                                    )}
                                >
                                    <option value="">None</option>

                                    {[1, 2, 3, 4, 5].map(n => (
                                        <option key={n}>{n}</option>
                                    ))}
                                </select>
                            </label>

                            <button
                                disabled={busy}
                                onClick={() => change(
                                    () => booksApi.deleteBook(b.id)
                                )}
                            >
                                Delete
                            </button>
                        </article>
                    ))
                )}

                <button
                    disabled={loading || filters.page === 1}
                    onClick={() => setFilters(old => ({
                        ...old,
                        page: old.page - 1
                    }))}
                >
                    Previous
                </button>

                {' '}
                Page {filters.page} of {Math.max(1, Math.ceil(total / filters.limit))}
                {' '}

                <button
                    disabled={loading || filters.page * filters.limit >= total}
                    onClick={() => setFilters(old => ({
                        ...old,
                        page: old.page + 1
                    }))}
                >
                    Next
                </button>
            </section>
        </main>
    );
}