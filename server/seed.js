import mongoose from 'mongoose';
import Author from './models/Author.js';
import Book from './models/Book.js';

try {
    await mongoose.connect(
        process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readinglist',
        { serverSelectionTimeoutMS: 5000 }
    );

    await Promise.all([Author.init(), Book.init()]);

    await Book.deleteMany({});
    await Author.deleteMany({});

    const [a, b, c, d] = await Author.create([
        {
            name: 'Jane Austen',
            born: 1775
        },
        {
            name: 'J. R. R. Tolkien',
            born: 1892
        },
        {
            name: 'Carl Sagan',
            born: 1934
        },
        {
            name: 'Mary Shelley',
            born: 1797
        }
    ]);

    await Book.create([
        {
            title: 'Pride and Prejudice',
            author: a.id,
            year: 1813,
            genre: 'fiction',
            read: true,
            rating: 5,
            tags: ['classic']
        },
        {
            title: 'Emma',
            author: a.id,
            year: 1815,
            genre: 'fiction'
        },
        {
            title: 'The Hobbit',
            author: b.id,
            year: 1937,
            genre: 'fantasy',
            read: true,
            rating: 4,
            tags: ['adventure']
        },
        {
            title: 'The Fellowship of the Ring',
            author: b.id,
            year: 1954,
            genre: 'fantasy'
        },
        {
            title: 'Cosmos',
            author: c.id,
            year: 1980,
            genre: 'science',
            tags: ['space']
        },
        {
            title: 'Pale Blue Dot',
            author: c.id,
            year: 1994,
            genre: 'science'
        },
        {
            title: 'Frankenstein',
            author: d.id,
            year: 1818,
            genre: 'fiction'
        },
        {
            title: 'The Last Man',
            author: d.id,
            year: 1826,
            genre: 'fiction'
        }
    ]);

    console.log('Seed complete');

} catch (error) {
    console.error(error);
    process.exitCode = 1;

} finally {
    await mongoose.disconnect();
}