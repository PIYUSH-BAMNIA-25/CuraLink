/**
 * CuraLink — Chat Routes
 * Express router for chat endpoints with input validation.
 */

const { Router } = require('express');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation.middleware');
const chatController = require('../controllers/chat.controller');

const router = Router();

// ─── Validation Rules ────────────────────────────────────
const messageValidation = [
    body('message')
        .isString()
        .withMessage('message must be a string')
        .trim()
        .notEmpty()
        .withMessage('message is required')
        .isLength({ max: 500 })
        .withMessage('message must be 500 characters or fewer'),
    body('sessionId')
        .optional()
        .isString()
        .withMessage('sessionId must be a string')
        .trim(),
    body('disease')
        .optional()
        .isString()
        .withMessage('disease must be a string')
        .trim()
        .isLength({ max: 100 })
        .withMessage('disease must be 100 characters or fewer'),
    body('intent')
        .optional()
        .isString()
        .withMessage('intent must be a string')
        .trim()
        .isLength({ max: 200 })
        .withMessage('intent must be 200 characters or fewer'),
    body('location')
        .optional()
        .isString()
        .withMessage('location must be a string')
        .trim(),
];

// ─── Routes ──────────────────────────────────────────────

/**
 * POST /api/chat/message
 * Send a medical query, get AI-synthesized research response.
 */
router.post('/message', messageValidation, handleValidationErrors, chatController.sendMessage);

/**
 * GET /api/chat/history/:sessionId
 * Retrieve conversation history for a session.
 */
router.get('/history/:sessionId', chatController.getHistory);

/**
 * DELETE /api/chat/history/:sessionId
 * Clear conversation history for a session.
 */
router.delete('/history/:sessionId', chatController.clearHistory);

module.exports = router;
