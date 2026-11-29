import mongoose from 'mongoose';
import { toJSON, genres, yearRules } from './shared.js';

const schema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        minLength: 1,
        maxLength: 100
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Author',
        required: true
    },
    year: {
        ...yearRules,
        required: true
    },
    genre: {
        type: String,
        enum: genres,
        default: 'other'
    },
    read: {
        type: Boolean,
        default: false
    },
    rating: {
        type: Number,
        default: null,
        min: 1,
        max: 5,
        validate: {
            validator(value) {
                return value === null || (Number.isInteger(value) && this.read === true);
            },
            message: 'Rating must be an integer and is allowed only for read books'
        }
    },
    tags: {
        type: [{
            type: String,
            trim: true,
            lowercase: true,
            minLength: 1,
            maxLength: 20,
            required: true
        }],
        default: [],
        validate: {
            validator: v => Array.isArray(v) && v.length <= 5,
            message: 'At most 5 tags are allowed'
        }
    }
}, {
    timestamps: true,
    toJSON: {
        transform: toJSON
    }
});
schema.index({
    title: 1,
    author: 1
}, {
    unique: true,
    collation: {
        locale: 'en',
        strength: 2
    }
});

export default mongoose.model('Book', schema);