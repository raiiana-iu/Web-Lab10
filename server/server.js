import mongoose from 'mongoose';
import Author from './models/Author.js';
import Book from './models/Book.js';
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