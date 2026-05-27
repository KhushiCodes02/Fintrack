const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

class AuthService {
  generateToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '30d',
    });
  }

  generateTokenPair(userId) {
    const accessToken = this.generateToken(userId);
    const refreshToken = crypto.randomBytes(40).toString('hex');
    return { accessToken, refreshToken };
  }

  async register({ name, email, password }) {
    const existing = await User.findOne({ email });
    if (existing) {
      throw ApiError.conflict('An account with this email already exists');
    }

    const user = await User.create({ name, email, password });
    const token = this.generateToken(user._id);

    logger.info(`New user registered: ${email}`);

    return {
      user: user.toPublicJSON(),
      token,
    };
  }

  async login({ email, password }) {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    if (!user.isActive) {
      throw ApiError.unauthorized('Account has been deactivated');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    user.lastLogin = new Date();
    await user.save();

    const token = this.generateToken(user._id);
    logger.info(`User logged in: ${email}`);

    return {
      user: user.toPublicJSON(),
      token,
    };
  }

  async googleAuth({ email, name, googleId, avatar }) {
    let user = await User.findOne({ $or: [{ email }, { googleId }] });

    if (user) {
      if (!user.googleId) {
        user.googleId = googleId;
        await user.save();
      }
      user.lastLogin = new Date();
      await user.save();
    } else {
      user = await User.create({
        email,
        name,
        googleId,
        avatar: avatar || '',
        emailVerified: true,
      });
    }

    const token = this.generateToken(user._id);
    return { user: user.toPublicJSON(), token };
  }

  async getProfile(userId) {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found');
    return user.toPublicJSON();
  }

  async updateProfile(userId, updates) {
    const allowedFields = ['name', 'currency', 'monthlyBudget', 'avatar', 'preferences'];
    const filtered = {};
    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        filtered[field] = updates[field];
      }
    }

    const user = await User.findByIdAndUpdate(userId, filtered, {
      new: true,
      runValidators: true,
    });

    if (!user) throw ApiError.notFound('User not found');
    return user.toPublicJSON();
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId).select('+password');
    if (!user) throw ApiError.notFound('User not found');

    if (user.googleId && !user.password) {
      throw ApiError.badRequest('Google accounts use a different authentication method');
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw ApiError.unauthorized('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    return { message: 'Password updated successfully' };
  }

  async forgotPassword(email) {
    const user = await User.findOne({ email });
    if (!user) {
      throw ApiError.notFound('No account found with this email');
    }

    if (user.googleId) {
      throw ApiError.badRequest('Google accounts use a different authentication method');
    }

    const resetToken = user.generatePasswordResetToken();
    await user.save();

    return resetToken;
  }

  async resetPassword(token, newPassword) {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      throw ApiError.badRequest('Invalid or expired reset token');
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    return { message: 'Password reset successful' };
  }

  async deleteAccount(userId) {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found');

    await Promise.all([
      User.findByIdAndDelete(userId),
      require('../models/Transaction').deleteMany({ user: userId }),
      require('../models/Budget').deleteMany({ user: userId }),
      require('../models/Notification').deleteMany({ user: userId }),
      require('../models/FinancialGoal').deleteMany({ user: userId }),
      require('../models/AIInsight').deleteMany({ user: userId }),
      require('../models/RecurringTransaction').deleteMany({ user: userId }),
    ]);

    logger.info(`Account deleted: ${user.email}`);
    return { message: 'Account and all associated data deleted' };
  }
}

module.exports = new AuthService();
