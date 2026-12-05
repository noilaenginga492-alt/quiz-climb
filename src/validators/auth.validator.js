'use strict';

const { body } = require('express-validator');
const validate = require('../middlewares/validate');

const registerValidation = [
  body('school_id')
    .trim()
    .notEmpty()
    .withMessage('school_id is required')
    .isString()
    .withMessage('school_id must be a string')
    .isLength({ min: 1, max: 20 })
    .withMessage('school_id must be at most 20 characters'),
  body('full_name')
    .trim()
    .notEmpty()
    .withMessage('full_name is required')
    .isString()
    .withMessage('full_name must be a string')
    .isLength({ min: 1, max: 100 })
    .withMessage('full_name must be at most 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('email is required')
    .isEmail()
    .withMessage('email must be a valid email address')
    .isLength({ max: 255 })
    .withMessage('email must be at most 255 characters')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('password is required')
    .isString()
    .withMessage('password must be a string')
    .isLength({ min: 6 })
    .withMessage('password must be at least 6 characters'),
  validate,
];

const loginValidation = [
  body('school_id')
    .trim()
    .notEmpty()
    .withMessage('school_id is required')
    .isString()
    .withMessage('school_id must be a string'),
  body('password')
    .notEmpty()
    .withMessage('password is required')
    .isString()
    .withMessage('password must be a string'),
  validate,
];

module.exports = {
  registerValidation,
  loginValidation,
};
