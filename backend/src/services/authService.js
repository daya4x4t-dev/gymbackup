const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const prisma = require('../config/db');
const AppError = require('../utils/appError');
const generateReferralCode = require('../utils/generateReferralCode');

const signup = async ({ email, password, referralCode }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError('Email is already in use.', 409);

  const hashedPassword = await bcrypt.hash(password, 12);

  let referredBy = null;
  if (referralCode) {
    const referrer = await prisma.user.findFirst({ where: { referralCode } });
    if (!referrer) throw new AppError('Invalid referral code.', 400);
    referredBy = referrer.id;
  }

  let newReferralCode = generateReferralCode(email);
  while (await prisma.user.findFirst({ where: { referralCode: newReferralCode } })) {
    newReferralCode = generateReferralCode(email);
  }

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      referredBy,
      referralCode: newReferralCode,
    },
    select: {
      id: true,
      email: true,
      createdAt: true,
      referralCode: true,
    },
  });

  return user;
};

const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new AppError('Invalid email or password.', 401);

  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  if (!isPasswordCorrect) throw new AppError('Invalid email or password.', 401);

  return { id: user.id, email: user.email, referralCode: user.referralCode };
};

const createPasswordResetToken = async (email) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new AppError('No account found for this email.', 404);

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 1000 * 60 * 30);

  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      token,
      expiresAt,
    },
  });

  return token;
};

const resetPassword = async ({ token, newPassword }) => {
  const resetRecord = await prisma.passwordResetToken.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!resetRecord || resetRecord.expiresAt < new Date()) {
    throw new AppError('Token is invalid or expired.', 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetRecord.userId },
      data: { password: hashedPassword },
    }),
    prisma.passwordResetToken.delete({ where: { id: resetRecord.id } }),
  ]);
};

module.exports = { signup, login, createPasswordResetToken, resetPassword };
