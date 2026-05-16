import { Router } from 'express';
import { prisma } from '../prisma.js';
import { getCachedJson, setCachedJson } from '../cache.js';
import { searchQuerySchema } from '../validators.js';
import { formatDoctor, formatHospital } from '../utils/formatters.js';

const router = Router();

const contains = (value) => ({ contains: value, mode: 'insensitive' });

function buildHospitalWhere(query) {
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

  if (query.scope === 'city') where.city = 'Улаанбаатар';
  if (query.scope === 'locality') where.city = 'Орон нутаг';
  if (query.district) where.district = contains(query.district);
  if (query.province) where.province = contains(query.province);
  if (query.service) where.services = { has: query.service };
  if (query.acceptsInsurance !== undefined) where.acceptsInsurance = query.acceptsInsurance;
  if (query.minRating !== undefined) where.rating = { gte: query.minRating };

  return where;
}

function buildDoctorWhere(query) {
  const where = {};

  if (query.q) {
    where.OR = [
      { fullName: contains(query.q) },
      { specialty: contains(query.q) },
      { hospital: { name: contains(query.q) } },
      { hospital: { address: contains(query.q) } },
    ];
  }

  if (query.specialty) where.specialty = contains(query.specialty);
  if (query.maxFee !== undefined) where.consultationFee = { lte: query.maxFee };
  if (query.minRating !== undefined) where.rating = { gte: query.minRating };
  if (query.scope === 'city') where.hospital = { ...(where.hospital || {}), city: 'Улаанбаатар' };
  if (query.scope === 'locality') where.hospital = { ...(where.hospital || {}), city: 'Орон нутаг' };
  if (query.district) where.hospital = { ...(where.hospital || {}), district: contains(query.district) };
  if (query.province) where.hospital = { ...(where.hospital || {}), province: contains(query.province) };
  if (query.service) where.hospital = { ...(where.hospital || {}), services: { has: query.service } };
  if (query.acceptsInsurance !== undefined) {
    where.hospital = { ...(where.hospital || {}), acceptsInsurance: query.acceptsInsurance };
  }

  return where;
}

function sortItems(items, sort) {
  return [...items].sort((a, b) => {
    if (sort === 'fee_asc') return (a.consultationFee ?? Number.MAX_SAFE_INTEGER) - (b.consultationFee ?? Number.MAX_SAFE_INTEGER);
    if (sort === 'fee_desc') return (b.consultationFee ?? 0) - (a.consultationFee ?? 0);
    if (sort === 'name_asc') return a.name.localeCompare(b.name);
    return (b.rating ?? 0) - (a.rating ?? 0);
  });
}

router.get('/', async (req, res, next) => {
  try {
    const query = searchQuerySchema.parse(req.query);
    const cacheKey = `search:${JSON.stringify(query)}`;
    const cached = await getCachedJson(cacheKey);
    if (cached) return res.json(cached);

    const skip = (query.page - 1) * query.pageSize;
    const take = query.pageSize;
    let items = [];
    let total = 0;

    if (query.type === 'hospital') {
      const where = buildHospitalWhere(query);
      const [hospitals, count] = await Promise.all([
        prisma.hospital.findMany({ where, skip, take }),
        prisma.hospital.count({ where }),
      ]);
      items = hospitals.map(formatHospital);
      total = count;
    } else if (query.type === 'doctor') {
      const where = buildDoctorWhere(query);
      const [doctors, count] = await Promise.all([
        prisma.doctor.findMany({ where, include: { hospital: true }, skip, take }),
        prisma.doctor.count({ where }),
      ]);
      items = doctors.map(formatDoctor);
      total = count;
    } else {
      const [hospitals, doctors] = await Promise.all([
        prisma.hospital.findMany({ where: buildHospitalWhere(query), take: 50 }),
        prisma.doctor.findMany({ where: buildDoctorWhere(query), include: { hospital: true }, take: 50 }),
      ]);
      const combined = sortItems([...hospitals.map(formatHospital), ...doctors.map(formatDoctor)], query.sort);
      total = combined.length;
      items = combined.slice(skip, skip + take);
    }

    const response = {
      items: sortItems(items, query.sort),
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.ceil(total / query.pageSize),
      },
    };

    await prisma.searchLog.create({
      data: {
        userId: query.userId,
        keyword: query.q || null,
        filters: query,
        searchType: query.type,
        resultCount: total,
        ipAddress: req.ip,
      },
    });

    await setCachedJson(cacheKey, response, 45);
    return res.json(response);
  } catch (error) {
    return next(error);
  }
});

export default router;
