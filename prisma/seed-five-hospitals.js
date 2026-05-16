import { prisma } from '../server/prisma.js';

const hospitals = [
  {
    name: 'Интермед Эмнэлэг',
    logo: '🏥',
    city: 'Улаанбаатар',
    district: 'Хан-Уул',
    province: null,
    address: 'Хан-Уул дүүрэг, 15-р хороо, Махатма Гандийн гудамж',
    phone: '7701-1111',
    hours: 'Дав-Баа: 08:00-20:00, Бям: 09:00-16:00',
    latitude: 47.9061,
    longitude: 106.9114,
    type: 'Нэгдсэн эмнэлэг',
    rating: 4.8,
    acceptsInsurance: true,
    services: ['Дотор', 'Зүрх судас', 'Оношилгоо'],
  },
  {
    name: 'Грандмед Эмнэлэг',
    logo: '🏛️',
    city: 'Улаанбаатар',
    district: 'Хан-Уул',
    province: null,
    address: 'Хан-Уул дүүрэг, 11-р хороо, Зайсангийн гудамж',
    phone: '7700-0066',
    hours: 'Дав-Баа: 08:30-19:00, Бям: 09:00-15:00',
    latitude: 47.9048,
    longitude: 106.9038,
    type: 'Нэгдсэн эмнэлэг',
    rating: 4.7,
    acceptsInsurance: true,
    services: ['Мэс засал', 'Мэдрэл', 'Оношилгоо'],
  },
  {
    name: 'Сонгдо Эмнэлэг',
    logo: '🏥',
    city: 'Улаанбаатар',
    district: 'Чингэлтэй',
    province: null,
    address: 'Чингэлтэй дүүрэг, 1-р хороо, Самбуугийн гудамж',
    phone: '7011-1166',
    hours: '24 цаг нээлттэй',
    latitude: 47.9189,
    longitude: 106.9176,
    type: 'Нэгдсэн эмнэлэг',
    rating: 4.6,
    acceptsInsurance: false,
    services: ['Яаралтай тусламж', 'Дотор', 'Мэс засал'],
  },
  {
    name: 'Улсын Нэгдүгээр Төв Эмнэлэг',
    logo: '🏥',
    city: 'Улаанбаатар',
    district: 'Сүхбаатар',
    province: null,
    address: 'Сүхбаатар дүүрэг, 1-р хороо, Энхтайваны өргөн чөлөө',
    phone: '7011-3311',
    hours: '08:00 - 17:00',
    latitude: 47.9185,
    longitude: 106.9135,
    type: 'Төрийн эмнэлэг',
    rating: 4.5,
    acceptsInsurance: true,
    services: ['Дотор', 'Мэс засал', 'Сэргээн засах'],
  },
  {
    name: 'Дархан Нэгдсэн Эмнэлэг',
    logo: '🏥',
    city: 'Орон нутаг',
    district: null,
    province: 'Дархан-Уул',
    address: 'Дархан-Уул аймаг, Дархан хот, 12-р баг',
    phone: '7037-1122',
    hours: '08:00 - 17:00',
    latitude: 49.4673,
    longitude: 105.9326,
    type: 'Нэгдсэн эмнэлэг',
    rating: 4.3,
    acceptsInsurance: true,
    services: ['Дотор', 'Хүүхэд', 'Оношилгоо'],
  },
];

await prisma.$executeRawUnsafe(
  'TRUNCATE TABLE search_logs, doctor_schedules, doctors, hospitals RESTART IDENTITY CASCADE'
);

for (const hospital of hospitals) {
  await prisma.hospital.create({ data: hospital });
}

const rows = await prisma.hospital.findMany({
  orderBy: { id: 'asc' },
  select: {
    id: true,
    name: true,
    city: true,
    district: true,
    province: true,
    rating: true,
  },
});

console.table(rows);
console.log(`hospital_count=${rows.length}`);

await prisma.$disconnect();
