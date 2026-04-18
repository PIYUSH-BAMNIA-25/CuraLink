/**
 * CuraLink — Conversation Model
 * Stores multi-turn conversation history per session.
 */

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
    {
        role: {
            type: String,
            enum: ['user', 'assistant'],
            required: true,
        },
        content: {
            type: String,
            required: true,
        },
        timestamp: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: false }
);

const conversationSchema = new mongoose.Schema(
    {
        sessionId: {
            type: String,
            required: true,
            index: true,
            unique: true,
        },
        messages: {
            type: [messageSchema],
            default: [],
        },
        context: {
            disease: { type: String, default: '' },
            intent: { type: String, default: '' },
            location: { type: String, default: '' },
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Conversation', conversationSchema);
