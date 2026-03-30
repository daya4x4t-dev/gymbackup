const prisma = require('../config/db');
const AppError = require('../utils/appError');

const createWorkout = async (req, res, next) => {
  try {
    const { type, duration, calories, date } = req.body;

    if (!type || !duration || !calories || !date) {
      return next(new AppError('type, duration, calories, and date are required.', 400));
    }

    const workout = await prisma.workout.create({
      data: {
        userId: req.user.id,
        type,
        duration: Number(duration),
        calories: Number(calories),
        date: new Date(date),
      },
    });

    return res.status(201).json({ status: 'success', data: { workout } });
  } catch (error) {
    return next(error);
  }
};

const getWorkouts = async (req, res, next) => {
  try {
    const workouts = await prisma.workout.findMany({
      where: { userId: req.user.id },
      orderBy: { date: 'desc' },
    });

    return res.status(200).json({ status: 'success', results: workouts.length, data: { workouts } });
  } catch (error) {
    return next(error);
  }
};

const updateWorkout = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await prisma.workout.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return next(new AppError('Workout not found.', 404));

    const payload = {};
    const fields = ['type', 'duration', 'calories', 'date'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'duration' || field === 'calories') payload[field] = Number(req.body[field]);
        else if (field === 'date') payload[field] = new Date(req.body[field]);
        else payload[field] = req.body[field];
      }
    });

    const workout = await prisma.workout.update({ where: { id }, data: payload });
    return res.status(200).json({ status: 'success', data: { workout } });
  } catch (error) {
    return next(error);
  }
};

const deleteWorkout = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await prisma.workout.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return next(new AppError('Workout not found.', 404));

    await prisma.workout.delete({ where: { id } });
    return res.status(200).json({ status: 'success', message: 'Workout deleted.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = { createWorkout, getWorkouts, updateWorkout, deleteWorkout };
