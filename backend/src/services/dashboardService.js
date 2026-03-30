const prisma = require('../config/db');

const getDashboardData = async (userId) => {
  const [profile, recentWorkouts, aggregates] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.workout.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 5,
    }),
    prisma.workout.aggregate({
      where: { userId },
      _count: { _all: true },
      _sum: { calories: true, duration: true },
    }),
  ]);

  return {
    profile,
    recentWorkouts,
    analytics: {
      totalWorkouts: aggregates._count._all,
      totalCalories: aggregates._sum.calories || 0,
      totalMinutes: aggregates._sum.duration || 0,
    },
  };
};

module.exports = { getDashboardData };
