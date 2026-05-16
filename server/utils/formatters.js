export function formatHospital(hospital) {
  return {
    id: hospital.id,
    kind: 'hospital',
    name: hospital.name,
    logo: hospital.logo,
    city: hospital.city,
    district: hospital.district,
    province: hospital.province,
    address: hospital.address,
    phone: hospital.phone,
    hours: hospital.hours,
    type: hospital.type,
    rating: hospital.rating,
    acceptsInsurance: hospital.acceptsInsurance,
    services: hospital.services,
    geo: {
      lat: hospital.latitude,
      lng: hospital.longitude,
    },
  };
}

export function formatDoctor(doctor) {
  const hospital = doctor.hospital ? formatHospital(doctor.hospital) : null;

  return {
    id: doctor.id,
    kind: 'doctor',
    name: doctor.fullName,
    fullName: doctor.fullName,
    specialty: doctor.specialty,
    experienceYears: doctor.experienceYears,
    rating: doctor.rating,
    consultationFee: doctor.consultationFee,
    image: doctor.imageUrl,
    imageUrl: doctor.imageUrl,
    bio: doctor.bio,
    hospitalId: doctor.hospitalId,
    branchIds: [doctor.hospitalId],
    hospital,
    city: hospital?.city,
    district: hospital?.district,
    province: hospital?.province,
    address: hospital?.address,
    phone: hospital?.phone,
    geo: hospital?.geo,
  };
}
