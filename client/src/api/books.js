import { request } from './request';

export const listBooks = (filters, signal) => request(
    '/books?' + new URLSearchParams(
        Object.entries(filters).filter(([, v]) => v !== '')
    ),
    { signal }
);

export const stats = () => request('/stats');

export const addBook = body => request('/books', {
    method: 'POST',
    body
});

export const editBook = (id, body) => request('/books/' + id, {
    method: 'PATCH',
    body
});

export const deleteBook = id => request('/books/' + id, {
    method: 'DELETE'
});