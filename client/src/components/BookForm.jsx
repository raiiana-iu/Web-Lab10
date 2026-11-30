import React, { useState } from 'react';
export const genres = [
    'fiction',
    'non-fiction',
    'science',
    'history',
    'fantasy',
    'other'
];
export default function BookForm({ book, authors, busy, onSave, onCancel }) {
    const [form, setForm] = useState({
        title: book?.title || '',
        author: book?.author?.id || '',
        year: book?.year || '',
        genre: book?.genre || 'other',
        read: book?.read || false,
        rating: book?.rating ?? '',
        tags: book?.tags?.join(', ') || ''
    });

    const change = (key, value) => {
        setForm(old => ({
            ...old,
            [key]: value
        }));
    };

    return (
        <form
            onSubmit={e => {
                e.preventDefault();

                onSave({
                    ...form,
                    year: Number(form.year),
                    rating: form.rating === ''
                        ? null
                        : Number(form.rating),
                    tags: form.tags
                        .split(',')
                        .map(t => t.trim())
                        .filter(Boolean)
                });
            }}
        >
            <h2>{book ? 'Edit book' : 'Add book'}</h2>

            <label>
                Title
                <input
                    required
                    value={form.title}
                    onChange={e => change('title', e.target.value)}
                />
            </label>

            <label>
                Author
                <select
                    required
                    value={form.author}
                    onChange={e => change('author', e.target.value)}
                >
                    <option value="">Select author</option>

                    {authors.map(a => (
                        <option key={a.id} value={a.id}>
                            {a.name}
                        </option>
                    ))}
                </select>
            </label>

            <label>
                Year
                <input
                    required
                    type="number"
                    value={form.year}
                    onChange={e => change('year', e.target.value)}
                />
            </label>

            <label>
                Genre
                <select
                    value={form.genre}
                    onChange={e => change('genre', e.target.value)}
                >
                    {genres.map(g => (
                        <option key={g}>{g}</option>
                    ))}
                </select>
            </label>

            <label>
                <input
                    type="checkbox"
                    checked={form.read}
                    onChange={e => setForm(old => ({
                        ...old,
                        read: e.target.checked,
                        rating: e.target.checked ? old.rating : ''
                    }))}
                />
                Read
            </label>

            <label>
                Rating
                <select
                    disabled={!form.read}
                    value={form.rating}
                    onChange={e => change('rating', e.target.value)}
                >
                    <option value="">Not rated</option>

                    {[1, 2, 3, 4, 5].map(n => (
                        <option key={n}>{n}</option>
                    ))}
                </select>
            </label>

            <label>
                Tags
                <input
                    value={form.tags}
                    placeholder="classic, adventure"
                    onChange={e => change('tags', e.target.value)}
                />
            </label>

            <button disabled={busy}>
                Save book
            </button>

            {book && (
                <button
                    type="button"
                    disabled={busy}
                    onClick={onCancel}
                >
                    Cancel
                </button>
            )}
        </form>
    );
}