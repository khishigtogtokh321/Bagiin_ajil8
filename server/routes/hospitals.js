import { Router } from 'express';
import { prisma } from '../prisma.js';
import { getCachedJson, setCachedJson } from '../cache.js';
import { mapQuerySchema } from '../validators.js';
import { distanceKm } from '../utils/distance.js';
import { formatHospital } from '../utils/formatters.js';

const router = Router();
const contains = (value) => ({ contains: value, mode: 'insensitive' });

router.get('/map', async (req, res, next) => {
  try {
    const query = mapQuerySchema.parse(req.query);
    const cacheKey = `hospitals:map:${JSON.stringify(query)}`;
    const cached = await getCachedJson(cacheKey);
    if (cached) return res.json(cached);

    const where = {};
    if (query.q) {
      where.OR = [
        { name: contains(query.q) },
        { address: contains(query.q) },
        { district: contains(query.q) },
        { province: contains(query.q) },
        { services: { has: query.q } },
      ];
    }

    if (
      query.north !== undefined
      && query.south !== undefined
      && query.east !== undefined
      && query.west !== undefined
    ) {
      where.latitude = { gte: query.south, lte: query.north };
      where.longitude = { gte: query.west, lte: query.east };
    }

    const hospitals = await prisma.hospital.findMany({ where, take: 250 });
    const origin = query.lat !== undefined && query.lng !== undefined
      ? { lat: query.lat, lng: query.lng }
      : null;

    const items = hospitals
      .map((hospital) => {
        const formatted = formatHospital(hospital);
        const distance = origin ? distanceKm(origin, formatted.geo) : null;
        return { ...formatted, distanceKm: distance === null ? null : Number(distance.toFixed(2)) };
      })
      .filter((hospital) => hospital.distanceKm === null || hospital.distanceKm <= query.radiusKm)
      .sort((a, b) => {
        if (a.distanceKm === null && b.distanceKm === null) return b.rating - a.rating;
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      })
      .slice(0, query.limit);

    const response = { items, total: items.length };
    await setCachedJson(cacheKey, response, 60);
    res.json(response);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const hospital = await prisma.hospital.findUnique({
      where: { id: Number(req.params.id) },
      include: { doctors: true },
    });

    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    return res.json({
      ...formatHospital(hospital),
      doctors: hospital.doctors.map((doctor) => ({
        id: doctor.id,
        name: doctor.fullName,
        specialty: doctor.specialty,
        rating: doctor.rating,
        consultationFee: doctor.consultationFee,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
