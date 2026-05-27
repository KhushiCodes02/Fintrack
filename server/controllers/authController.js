const authService = require('../services/authService');
const emailService = require('../services/emailService');
const ApiResponse = require('../utils/ApiResponse');
const logger = require('../utils/logger');

exports.register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    await emailService.sendWelcomeEmail(req.body.email, req.body.name);
    ApiResponse.created('Registration successful', result).send(res);
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    ApiResponse.success('Login successful', result).send(res);
  } catch (error) {
    next(error);
  }
};

exports.googleAuth = async (req, res, next) => {
  try {
    const result = await authService.googleAuth(req.body);
    ApiResponse.success('Google authentication successful', result).send(res);
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.userId);
    ApiResponse.success('Profile retrieved', user).send(res);
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const user = await authService.updateProfile(req.userId, req.body);
    ApiResponse.success('Profile updated', user).send(res);
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const result = await authService.changePassword(
      req.userId,
      req.body.currentPassword,
      req.body.newPassword
    );
    ApiResponse.success(result.message).send(res);
  } catch (error) {
    next(error);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const resetToken = await authService.forgotPassword(req.body.email);

    if (process.env.NODE_ENV !== 'production') {
      ApiResponse.success('Password reset link generated', {
        message: 'Email sent (if email service configured)',
        resetToken,
      }).send(res);
    } else {
      await emailService.sendPasswordResetEmail(req.body.email, resetToken);
      ApiResponse.success('Password reset link sent to your email').send(res);
    }
  } catch (error) {
    next(error);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const result = await authService.resetPassword(req.params.token, req.body.password);
    ApiResponse.success(result.message).send(res);
  } catch (error) {
    next(error);
  }
};

exports.deleteAccount = async (req, res, next) => {
  try {
    const result = await authService.deleteAccount(req.userId);
    ApiResponse.success(result.message).send(res);
  } catch (error) {
    next(error);
  }
};
