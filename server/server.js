import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import Author from './models/Author.js';
import { genres } from './models/shared.js';
import Book from './models/Book.js';
const app = express();

app.use(cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    exposedHeaders: ['X-Total-Count']
}));

app.use(express.json());

function fail(status, message) {
    const error = new Error(message);
    error.status = status;
    throw error;
}

function translate(error, res, next) {
    if (error.name === 'ValidationError') {
        return res.status(400).json({
            error: 'Validation failed',
            details: Object.values(error.errors).map(e => e.message)
        });
    }

    if (error.name === 'CastError') {
        return res.status(400).json({
            error: 'Invalid value'
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            error: 'Duplicate name or book title and author'
        });
    }

    if ([400, 404, 409].includes(error.status)) {
        return res.status(error.status).json({
            error: error.message
        });
    }

    next(error);
}

function route(handler) {
    return async (req, res, next) => {
        try {
            await handler(req, res);
        } catch (error) {
            translate(error, res, next);
        }
    };
}

function checkId(id) {
    if (!mongoose.isObjectIdOrHexString(id)) {
        fail(400, 'Invalid ObjectId');
    }
}

async function find(Model, id) {
    checkId(id);

    const doc = await Model.findById(id);

    if (!doc) {
        fail(404, 'Not found');
    }

    return doc;
}

function fields(body, names) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        fail(400, 'Expected an object body');
    }

    return Object.fromEntries(
        names
            .filter(name => Object.hasOwn(body, name))
            .map(name => [name, body[name]])
    );
}
const authorFields = ['name', 'born'];

const bookFields = [
    'title',
    'author',
    'year',
    'genre',
    'read',
    'rating',
    'tags'
];

async function checkAuthor(id) {
    if (
        !mongoose.isObjectIdOrHexString(id) ||
        !(await Author.exists({ _id: id }))
    ) {
        fail(400, 'Author must be an existing author id');
    }
}

async function populate(book) {
    await book.populate('author', 'name');
    return book;
}

app.get('/api/authors', route(async (req, res) => {
    res.json(await Author.find().sort('name'));
}));

app.get('/api/authors/:id', route(async (req, res) => {
    res.json(await find(Author, req.params.id));
}));

app.post('/api/authors', route(async (req, res) => {
    const author = await Author.create(
        fields(req.body, authorFields)
    );

    res.location(`/api/authors/${author.id}`)
        .status(201)
        .json(author);
}));

app.patch('/api/authors/:id', route(async (req, res) => {
    const author = await find(Author, req.params.id);

    author.set(fields(req.body, authorFields));

    await author.save();

    res.json(author);
}));
app.delete('/api/authors/:id', route(async (req, res) => {
    const author = await find(Author, req.params.id);

    if (await Book.exists({ author: author._id })) {
        fail(409, 'Cannot delete an author who has books');
    }

    await author.deleteOne();

    res.status(204).end();
}));


app.get('/api/books/:id', route(async (req, res) => {
    res.json(await populate(await find(Book, req.params.id)));
}));

app.post('/api/books', route(async (req, res) => {
    const book = new Book(fields(req.body, bookFields));

    await book.validate();
    await checkAuthor(book.author);
    await book.save();

    res.location(`/api/books/${book.id}`)
        .status(201)
        .json(await populate(book));
}));

async function update(req, res, replace) {
    const book = await find(Book, req.params.id);
    const data = fields(req.body, bookFields);

    if (replace) {
        const replacement = new Book(data);

        await replacement.validate();

        for (const key of bookFields) {
            book.set(key, replacement.get(key));
        }
    } else {
        book.set(data);
    }

    await book.validate();
    await checkAuthor(book.author);
    await book.save();

    res.json(await populate(book));
}

app.put('/api/books/:id', route(async (req, res) => {
    await update(req, res, true);
}));

app.patch('/api/books/:id', route(async (req, res) => {
    await update(req, res, false);
}));

app.delete('/api/books/:id', route(async (req, res) => {
    const book = await find(Book, req.params.id);

    await book.deleteOne();

    res.status(204).end();
}));

app.get('/api/stats', route(async (req, res) => {
    const books = await Book.find();

    const read = books.filter(b => b.read).length;
    const rated = books.filter(b => b.rating !== null);

    const byGenre = {};

    for (const b of books) {
        byGenre[b.genre] = (byGenre[b.genre] || 0) + 1;
    }

    res.json({
        total: books.length,
        read,
        unread: books.length - read,
        averageRating: rated.length
            ? Math.round(
                rated.reduce((sum, b) => sum + b.rating, 0) /
                rated.length * 10
            ) / 10
            : null,
        byGenre
    });
}));

app.get('/api/books', route(async (req, res) => {
    const q = req.query;
    const filter = {};

    for (const [key, value] of Object.entries(q)) {
        if (typeof value !== 'string') {
            fail(400, `Invalid or repeated parameter: ${key}`);
        }
    }

    if (q.genre !== undefined) {
        if (!genres.includes(q.genre)) {
            fail(400, 'Invalid genre');
        }

        filter.genre = q.genre;
    }

    if (q.read !== undefined) {
        if (!['true', 'false'].includes(q.read)) {
            fail(400, 'Invalid read');
        }

        filter.read = q.read === 'true';
    }

    if (q.author !== undefined) {
        checkId(q.author);
        filter.author = q.author;
    }

    if (q.tag !== undefined) {
        const tag = q.tag.trim().toLowerCase();

        if (!tag || tag.length > 20) {
            fail(400, 'Invalid tag');
        }

        filter.tags = tag;
    }

    if (q.q !== undefined) {
        filter.title = new RegExp(
            q.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
            'i'
        );
    }

    const sort = q.sort ?? 'createdAt';
    const order = q.order ?? 'asc';

    if (
        !['title', 'year', 'rating', 'createdAt'].includes(sort) ||
        !['asc', 'desc'].includes(order)
    ) {
        fail(400, 'Invalid sort or order');
    }

    function positive(value, fallback, max) {
        if (value === undefined) {
            return fallback;
        }

        const n = Number(value);

        if (
            !/^\d+$/.test(value) ||
            !Number.isSafeInteger(n) ||
            n < 1 ||
            n > max
        ) {
            fail(400, 'Invalid page or limit');
        }

        return n;
    }

    const limit = positive(q.limit, 10, 50);
    const page = positive(q.page, 1, Number.MAX_SAFE_INTEGER);

    const skip = (page - 1) * limit;

    if (!Number.isSafeInteger(skip)) {
        fail(400, 'Page too large');
    }

    const [books, total] = await Promise.all([
        Book.find(filter)
            .sort({
                [sort]: order === 'asc' ? 1 : -1,
                _id: 1
            })
            .skip(skip)
            .limit(limit)
            .populate('author', 'name'),

        Book.countDocuments(filter)
    ]);

    res.set('X-Total-Count', String(total)).json(books);
}));




app.use('/api', (req, res) => {
    res.status(404).json({
        error: 'Not found'
    });
});

app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'Malformed JSON'
        });
    }

    console.error(err);

    res.status(500).json({
        error: 'Something went wrong'
    });
});

try {
    await mongoose.connect(
        process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readinglist',
        { serverSelectionTimeoutMS: 5000 }
    );

    await Promise.all([
        Author.init(),
        Book.init()
    ]);

    app.listen(Number(process.env.PORT || 3000), () => {
        console.log('Server ready');
    });

} catch (error) {
    console.error('Database startup failed:', error.message);

    await mongoose.disconnect();

    process.exit(1);
}