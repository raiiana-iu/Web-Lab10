import mongoose from 'mongoose';
import { toJSON, yearRules } from './shared.js';

const schema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minLength: 1,
        maxLength: 100,
        unique: true
    },
    born: yearRules
}, {
    timestamps: true,
    toJSON: {
        transform: toJSON
    }
});

export default mongoose.model('Author', schema);