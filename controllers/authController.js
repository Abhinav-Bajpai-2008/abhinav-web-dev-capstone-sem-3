const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL = '7d';

function signTokens(userId) {
  if (!process.env.JWT_ACCESS_SECRET || !process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be configured');
  }
  const payload = { sub: userId.toString() };
  return {
    accessToken: jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TOKEN_TTL }),
    refreshToken: jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_TTL }),
  };
}

function setRefreshCookie(res, token) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

/** Allow customers and cooks to register; admin accounts remain provisioned separately. */
async function register(req, res, next) {
  try {
    const { name, email, password, phone, address, role = 'customer' } = req.body;
    if (
      typeof name !== 'string' || !name.trim()
      || typeof email !== 'string' || !email.trim()
      || typeof password !== 'string' || password.length < 8
    ) {
      return res.status(400).json({ message: 'Name, email, and a password of at least 8 characters are required' });
    }
    if (!['customer', 'cook'].includes(role)) {
      return res.status(400).json({ message: 'Role must be customer or cook' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: typeof phone === 'string' ? phone.trim() : undefined,
      address: typeof address === 'string' ? address.trim() : undefined,
      role,
    });
    return res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    return next(error);
  }
}

/** Verify credentials, issue an access token, and set a rotating refresh cookie. */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const tokens = signTokens(user._id);
    user.refreshToken = tokens.refreshToken;
    await user.save();
    setRefreshCookie(res, tokens.refreshToken);
    return res.json({
      accessToken: tokens.accessToken,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    return next(error);
  }
}

/** Rotate the refresh cookie and return a fresh access token. */
async function refresh(req, res, next) {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'Refresh token required' });
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.sub).select('+refreshToken');
    if (!user || user.refreshToken !== token) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const tokens = signTokens(user._id);
    user.refreshToken = tokens.refreshToken;
    await user.save();
    setRefreshCookie(res, tokens.refreshToken);
    return res.json({
      accessToken: tokens.accessToken,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Invalid or expired refresh token' });
    }
    return next(error);
  }
}

/** Revoke the stored refresh token and clear its cookie. */
async function logout(req, res, next) {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      await User.updateOne({ refreshToken: token }, { $set: { refreshToken: null } });
    }
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    });
    return res.json({ message: 'Logged out successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login, refresh, logout };
