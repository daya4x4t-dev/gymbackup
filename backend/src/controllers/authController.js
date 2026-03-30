const generateToken = require('../utils/generateToken');
const AppError = require('../utils/appError');
const authService = require('../services/authService');

const signup = async (req, res, next) => {
  try {
    const { email, password, referralCode } = req.body;

    if (!email || !password) {
      return next(new AppError('Email and password are required.', 400));
    }

    const user = await authService.signup({ email, password, referralCode });
    const token = generateToken({ id: user.id });

    return res.status(201).json({
      status: 'success',
      message: 'User registered successfully.',
      token,
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Email and password are required.', 400));
    }

    const user = await authService.login({ email, password });
    const token = generateToken({ id: user.id });

    return res.status(200).json({
      status: 'success',
      message: 'Login successful.',
      token,
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return next(new AppError('Email is required.', 400));

    const resetToken = await authService.createPasswordResetToken(email);

    return res.status(200).json({
      status: 'success',
      message: 'Password reset token generated. Use this token to reset password.',
      data: { resetToken },
    });
  } catch (error) {
    return next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return next(new AppError('Token and newPassword are required.', 400));
    }

    await authService.resetPassword({ token, newPassword });

    return res.status(200).json({
      status: 'success',
      message: 'Password reset successful.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { signup, login, forgotPassword, resetPassword };
