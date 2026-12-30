'use strict';

const userRepository = require('../repositories/user.repository');
const passwordSecurity = require('../security/password');
const tokenSecurity = require('../security/token');
const { conflict, unauthorized } = require('../errors/app-error');

function sanitizeUser(user) {
  return {
    user_id: user.user_id,
    school_id: user.school_id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
  };
}

async function register({ school_id, full_name, email, password }) {
  const existingSchoolId = await userRepository.findBySchoolId(school_id);
  if (existingSchoolId) {
    throw conflict('SCHOOL_ID_EXISTS', 'An account with that school_id already exists.');
  }

  const password_hash = await passwordSecurity.hash(password);

  let created;
  try {
    created = await userRepository.create({
      school_id,
      full_name,
      email,
      role: 'PLAYER',
      password_hash,
    });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      throw conflict('ACCOUNT_EXISTS', 'An account with that school_id or email already exists.');
    }
    throw err;
  }

  const user = await userRepository.findById(created.user_id);
  const accessToken = tokenSecurity.issue(user);

  return {
    token: accessToken,
    user: sanitizeUser(user),
  };
}

async function login({ school_id, password }) {
  const account = await userRepository.findForLogin(school_id);
  const validPassword = await passwordSecurity.matches(
    password,
    account ? account.password_hash : null
  );

  if (!account || !validPassword) {
    throw unauthorized('Invalid school_id or password.', 'INVALID_CREDENTIALS');
  }

  const accessToken = tokenSecurity.issue(account);

  return {
    token: accessToken,
    user: sanitizeUser(account),
  };
}

async function me(account) {
  if (!account) {
    throw unauthorized();
  }

  return sanitizeUser(account);
}

module.exports = {
  register,
  login,
  me,
};
