/**
 * CuraLink — Validation Middleware
 * Reusable middleware to check express-validator results.
 */

const { validationResult } = require('express-validator');

/**
 * Checks for validation errors from express-validator.
 * Returns 400 with structured error list if validation fails.
 * Otherwise, calls next().
 */
function handleValidationErrors(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: 'Validation failed',
            details: errors.array().map((err) => ({
                field: err.path,
                message: err.msg,
                value: err.value,
            })),
        });
    }
    next();
}

module.exports = { handleValidationErrors };
