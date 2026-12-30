'use strict';

const { AppError } = require('../errors/app-error');
const constraintMap = require('../errors/constraint-map');

function matchConstraint(err) {
  const haystack = [
    err && err.name,
    err && err.parent && err.parent.code,
    err && err.parent && err.parent.constraint,
    err && err.original && err.original.code,
    err && err.original && err.original.constraint,
    err && err.message,
    err && err.parent && err.parent.message
  ]
    .filter(Boolean)
    .join(' ');

  for (const [key, mapped] of Object.entries(constraintMap)) {
    if (haystack.includes(key)) {
      return mapped;
    }
  }
  return null;
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const mappedConstraint = matchConstraint(err);
  if (mappedConstraint) {
    const statusCode = Number.isInteger(mappedConstraint.status) ? mappedConstraint.status : 500;
    return res.status(statusCode).json({
      error: {
        code: mappedConstraint.code,
        message: mappedConstraint.message
      }
    });
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'The request body is not valid JSON.'
      }
    });
  }

  const statusCode = Number.isInteger(err && err.statusCode)
    ? err.statusCode
    : (Number.isInteger(err && err.status) ? err.status : null);

  if ((err instanceof AppError) || statusCode) {
    const codeToUse = statusCode || 400;
    const payload = {
      error: {
        code: (err && (err.code || err.errorCode)) || 'ERROR',
        message: (err && err.message) || 'Request failed'
      }
    };
    if (err && err.details) {
      payload.error.details = err.details;
    }
    return res.status(codeToUse).json(payload);
  }
  console.error(err);
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong on the server.'
    }
  });
}

module.exports = errorHandler;
