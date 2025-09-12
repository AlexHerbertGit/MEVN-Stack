// Auth Controller

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const COOKIE_NAME = 'jwt';
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const isProd = process.env.NODE_ENV === 'production';

function signJwt(userId, role) {
  return jwt.sign({ sub: userId, role }, process.env.JWT_SECRET, { expiresIn: '2h' });
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: TWO_HOURS_MS
  });
}

// POST /auth/register
async function register(req, res) {
  try {
    const { name, email, password, role } = req.body;
    if (!['beneficiary', 'member'].includes(role)) {
      return res.status(422).json({ error: 'Invalid role' });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ error: 'Email already in use' });

    const passwordHash = await bcrypt.hash(password, 10);
    const tokenBalance = role === 'beneficiary' ? 10 : 0; // <-- seed 10 tokens
    const user = await User.create({ name, email, passwordHash, role, tokenBalance });

    setAuthCookie(res, signJwt(user._id.toString(), role));

    return res.status(201).json({
      id: user._id, name: user.name, email: user.email, role: user.role, tokenBalance: user.tokenBalance
    });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
}

// POST /auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    setAuthCookie(res, signJwt(user._id.toString(), user.role));

    return res.json({
      id: user._id, name: user.name, email: user.email, role: user.role, tokenBalance: user.tokenBalance
    });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
}

// GET /auth/me
async function me(req, res) {
  try {
    // req.user.id is set by auth middleware after verifying the cookie
    const user = await User.findById(req.user.id).lean();
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      tokenBalance: user.tokenBalance,   // <-- include balance
    });
  } catch {
    return res.status(500).json({ error: 'Server error' });
  }
}

// POST /auth/logout
function logout(req, res) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'lax', secure: isProd, path: '/' });
  return res.json({ ok: true });
}

module.exports = { register, login, me, logout };