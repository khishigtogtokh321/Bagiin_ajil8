import { Router } from 'express';
import { prisma } from '../prisma.js';
import { scheduleQuerySchema } from '../validators.js';
import { formatDoctor } from '../utils/formatters.js';

const router = Router();
const contains = (value) => ({ contains: value, mode: 'insensitive' });

router.get('/', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const specialty = typeof req.query.specialty === 'string' ? req.query.specialty.trim() : '';
    const hospitalId = req.query.hospitalId ? Number(req.query.hospitalId) : undefined;

    const where = {};
    if (q) {
      where.OR = [
        { fullName: contains(q) },
        { specialty: contains(q) },
        { hospital: { name: contains(q) } },
      ];
    }
    if (specialty) where.specialty = contains(specialty);
    if (Number.isInteger(hospitalId)) where.hospitalId = hospitalId;

    const doctors = await prisma.doctor.findMany({
      where,
      include: { hospital: true },
      take: 50,
      orderBy: [{ rating: 'desc' }, { fullName: 'asc' }],
    });

    res.json({ items: doctors.map(formatDoctor), total: doctors.length });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/schedules', async (req, res, next) => {
  try {
    const doctorId = Number(req.params.id);
    const query = scheduleQuerySchema.parse(req.query);

    const schedules = await prisma.doctorSchedule.findMany({
      where: {
        doctorId,
        status: query.status,
        date: {
          gte: new Date(`${query.startDate}T00:00:00`),
          lte: new Date(`${query.endDate}T00:00:00`),
        },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });

    const grouped = new Map();
    schedules.forEach((schedule) => {
      const date = schedule.date.toISOString().slice(0, 10);
      if (!grouped.has(date)) grouped.set(date, []);
      grouped.get(date).push(schedule.startTime);
    });

    res.json({
      items: Array.from(grouped.entries()).map(([date, slots]) => ({
        date,
        slots,
        availableCount: slots.length,
      })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
