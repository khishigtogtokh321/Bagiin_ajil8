import { prisma } from '../server/prisma.js';

const hospitals = [
  {
    name: 'Интермед Эмнэлэг',
    logo: '🏥',
    city: 'Улаанбаатар',
    district: 'Хан-Уул',
    address: 'Хан-Уул дүүрэг, 15-р хороо, Махатма Гандийн гудамж',
    phone: '7701-1111',
    hours: 'Дав-Баа: 08:00-20:00, Бям: 09:00-16:00',
    latitude: 47.9061,
    longitude: 106.9114,
    type: 'Нэгдсэн эмнэлэг',
    rating: 4.8,
    acceptsInsurance: true,
    services: ['Дотор', 'Зүрх судас', 'Оношилгоо', 'Шүд'],
  },
  {
    name: 'Грандмед Эмнэлэг',
    logo: '🏛️',
    city: 'Улаанбаатар',
    district: 'Хан-Уул',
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
    name: 'Өргөө Амаржих',
    logo: '👶',
    city: 'Улаанбаатар',
    district: 'Сүхбаатар',
    address: 'Сүхбаатар дүүрэг, 4-р хороо, Залуучуудын өргөн чөлөө',
    phone: '7011-0000',
    hours: '24 цаг нээлттэй',
    latitude: 47.9221,
    longitude: 106.9327,
    type: 'Амаржих газар',
    rating: 4.4,
    acceptsInsurance: true,
    services: ['Эх барих', 'Эмэгтэйчүүд', 'Хүүхэд'],
  },
  {
    name: 'Баян-Өлгий Оношилгоо Төв',
    logo: '🏛️',
    city: 'Орон нутаг',
    province: 'Баян-Өлгий',
    address: 'Баян-Өлгий аймаг, Өлгий хот, 5-р баг',
    phone: '7042-2211',
    hours: '08:00 - 18:00',
    latitude: 48.9707,
    longitude: 89.9678,
    type: 'Оношилгоо',
    rating: 4.2,
    acceptsInsurance: false,
    services: ['Оношилгоо', 'Дотор'],
  },
  {
    name: 'Дархан Нэгдсэн Эмнэлэг',
    logo: '🏥',
    city: 'Орон нутаг',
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

const doctorTemplates = [
  ['Д.Анхбаяр', 'Ерөнхий шүдний эмч', 12, 4.9, 60000],
  ['Б.Лхагвасүрэн', 'Амны хөндийн мэс засалч', 15, 4.8, 90000],
  ['Г.Оюунбилэг', 'Гажиг засалч', 10, 4.7, 80000],
  ['С.Тэмүүлэн', 'Хүүхдийн шүдний эмч', 8, 4.6, 55000],
  ['Э.Мишээл', 'Гоо сайхны шүдний эмч', 9, 4.8, 85000],
  ['Т.Бат-Эрдэнэ', 'Имплант судлаач', 14, 4.9, 120000],
];

const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

async function main() {
  await prisma.searchLog.deleteMany();
  await prisma.doctorSchedule.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.hospital.deleteMany();

  for (const [hospitalIndex, hospital] of hospitals.entries()) {
    const createdHospital = await prisma.hospital.create({ data: hospital });
    const doctorsForHospital = doctorTemplates.slice(0, hospitalIndex < 5 ? 4 : 2);

    for (const [doctorIndex, [fullName, specialty, experienceYears, rating, consultationFee]] of doctorsForHospital.entries()) {
      const doctor = await prisma.doctor.create({
        data: {
          hospitalId: createdHospital.id,
          fullName,
          specialty,
          experienceYears,
          rating,
          consultationFee,
          imageUrl: `https://images.unsplash.com/photo-${doctorIndex % 2 === 0 ? '1612349317150-e413f6a5b16d' : '1537368910025-700350fe46c7'}?q=80&w=200&h=200&auto=format&fit=crop`,
          bio: `${fullName} эмч нь ${specialty} чиглэлээр ${experienceYears} жил ажилласан туршлагатай.`,
        },
      });

      for (let dayOffset = 0; dayOffset < 10; dayOffset += 1) {
        const scheduleDate = addDays(new Date(), dayOffset);
        if (scheduleDate.getDay() === 0) continue;

        await prisma.doctorSchedule.createMany({
          data: [
            { doctorId: doctor.id, date: scheduleDate, startTime: '09:00', endTime: '09:30', status: 'AVAILABLE' },
            { doctorId: doctor.id, date: scheduleDate, startTime: '10:00', endTime: '10:30', status: dayOffset % 3 === 0 ? 'BOOKED' : 'AVAILABLE' },
            { doctorId: doctor.id, date: scheduleDate, startTime: '14:00', endTime: '14:30', status: 'AVAILABLE' },
            { doctorId: doctor.id, date: scheduleDate, startTime: '16:00', endTime: '16:30', status: 'AVAILABLE' },
          ],
        });
      }
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
