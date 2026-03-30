const prisma = require('../config/db');
const AppError = require('../utils/appError');
const { getDashboardData } = require('../services/dashboardService');

const upsertProfile = async (req, res, next) => {
  try {
    const { name, age, weight, height, fitness_goal } = req.body;

    if (!name || !age || !weight || !height || !fitness_goal) {
      return next(new AppError('All profile fields are required.', 400));
    }

    const profile = await prisma.profile.upsert({
      where: { userId: req.user.id },
      update: { name, age: Number(age), weight: Number(weight), height: Number(height), fitnessGoal: fitness_goal },
      create: {
        userId: req.user.id,
        name,
        age: Number(age),
        weight: Number(weight),
        height: Number(height),
        fitnessGoal: fitness_goal,
      },
    });

    return res.status(200).json({
      status: 'success',
      message: 'Profile saved successfully.',
      data: { profile },
    });
  } catch (error) {
    return next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const profile = await prisma.profile.findUnique({ where: { userId: req.user.id } });
    if (!profile) return next(new AppError('Profile not found.', 404));

    return res.status(200).json({ status: 'success', data: { profile } });
  } catch (error) {
    return next(error);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const dashboard = await getDashboardData(req.user.id);

    return res.status(200).json({
      status: 'success',
      data: dashboard,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { upsertProfile, getProfile, getDashboard };
