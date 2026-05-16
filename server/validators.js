import { z } from 'zod';

const toNumber = (fallback, min, max) => z.coerce.number().min(min).max(max).catch(fallback);

export const searchQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(''),
  type: z.enum(['all', 'doctor', 'hospital']).optional().default('all'),
  scope: z.enum(['all', 'city', 'locality', 'others']).optional().default('all'),
  specialty: z.string().trim().max(80).optional(),
  service: z.string().trim().max(80).optional(),
  district: z.string().trim().max(80).optional(),
  province: z.string().trim().max(80).optional(),
  acceptsInsurance: z.coerce.boolean().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  maxFee: z.coerce.number().int().min(0).optional(),
  sort: z.enum(['rating_desc', 'fee_asc', 'fee_desc', 'name_asc']).optional().default('rating_desc'),
  page: toNumber(1, 1, 500),
  pageSize: toNumber(12, 1, 50),
  userId: z.string().trim().max(80).optional(),
});

export const mapQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(''),
  north: z.coerce.number().min(-90).max(90).optional(),
  south: z.coerce.number().min(-90).max(90).optional(),
  east: z.coerce.number().min(-180).max(180).optional(),
  west: z.coerce.number().min(-180).max(180).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().min(0.1).max(100).optional().default(10),
  limit: toNumber(50, 1, 100),
});

export const scheduleQuerySchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(['AVAILABLE', 'BOOKED', 'CANCELLED']).optional().default('AVAILABLE'),
});
