import { PrismaClient, UserRole, Gender } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...\n');

  // Hash password for demo accounts
  const demoPassword = await bcrypt.hash('Demo123!', 10);

  // ======================
  // DEMO PATIENT ACCOUNT
  // ======================
  console.log('👤 Creating demo patient account...');
  const patientUser = await prisma.user.upsert({
    where: { email: 'patient@demo.com' },
    update: {},
    create: {
      email: 'patient@demo.com',
      passwordHash: demoPassword,
      role: UserRole.PATIENT,
      isVerified: true,
      isActive: true,
      profile: {
        create: {
          firstName: 'Ahmed',
          lastName: 'Al-Mansouri',
          dateOfBirth: new Date('1990-05-15'),
          gender: Gender.MALE,
          phoneNumber: '+966 50 123 4567',
          address: '123 King Fahd Road',
          city: 'Riyadh',
          country: 'Saudi Arabia',
          postalCode: '11564',
        }
      },
      patient: {
        create: {
          bloodType: 'A+',
          allergies: ['Penicillin', 'Peanuts'],
          emergencyContact: '+966 50 987 6543',
          insuranceInfo: {
            provider: 'Saudi Health Insurance',
            policyNumber: 'SHI-2024-001234',
            expiryDate: '2025-12-31'
          }
        }
      }
    }
  });
  console.log('✅ Demo patient created: patient@demo.com / Demo123!\n');

  // ======================
  // 10 DOCTORS WITH ARABIC NAMES
  // ======================
  console.log('👨‍⚕️ Creating 10 doctors with Arabic names...\n');

  const doctors = [
    {
      email: 'dr.mohammed.khalid@billiant.health',
      firstName: 'محمد (Mohammed)',
      lastName: 'Khalid',
      specialization: ['Cardiology', 'Internal Medicine'],
      experienceYears: 15,
      consultationFee: 250,
      bio: 'Board-certified cardiologist with extensive experience in interventional cardiology and heart disease prevention. Specialized in treating complex cardiovascular conditions.',
      languages: ['Arabic', 'English', 'French'],
      gender: Gender.MALE,
      licenseNumber: 'MC-SAU-2024-001',
      qualifications: ['MBBS - King Saud University', 'MD Cardiology - Harvard Medical School', 'Fellowship in Interventional Cardiology'],
      dateOfBirth: new Date('1978-03-20'),
      phoneNumber: '+966 50 111 2222'
    },
    {
      email: 'dr.fatima.hassan@billiant.health',
      firstName: 'فاطمة (Fatima)',
      lastName: 'Hassan',
      specialization: ['Pediatrics', 'Neonatology'],
      experienceYears: 12,
      consultationFee: 200,
      bio: 'Compassionate pediatrician specializing in newborn care and child development. Committed to providing comprehensive healthcare for children from birth through adolescence.',
      languages: ['Arabic', 'English'],
      gender: Gender.FEMALE,
      licenseNumber: 'MC-SAU-2024-002',
      qualifications: ['MBBS - Alexandria University', 'MD Pediatrics - Johns Hopkins', 'Board Certified Neonatologist'],
      dateOfBirth: new Date('1982-07-10'),
      phoneNumber: '+966 50 222 3333'
    },
    {
      email: 'dr.omar.abdullah@billiant.health',
      firstName: 'عمر (Omar)',
      lastName: 'Abdullah',
      specialization: ['Orthopedics', 'Sports Medicine'],
      experienceYears: 10,
      consultationFee: 280,
      bio: 'Orthopedic surgeon with expertise in joint replacement, sports injuries, and minimally invasive surgical techniques. Dedicated to helping patients regain mobility.',
      languages: ['Arabic', 'English', 'German'],
      gender: Gender.MALE,
      licenseNumber: 'MC-SAU-2024-003',
      qualifications: ['MBBS - Cairo University', 'MS Orthopedics - Mayo Clinic', 'Fellowship in Sports Medicine'],
      dateOfBirth: new Date('1985-11-05'),
      phoneNumber: '+966 50 333 4444'
    },
    {
      email: 'dr.layla.salem@billiant.health',
      firstName: 'ليلى (Layla)',
      lastName: 'Salem',
      specialization: ['Dermatology', 'Cosmetic Dermatology'],
      experienceYears: 9,
      consultationFee: 220,
      bio: 'Expert dermatologist specializing in both medical and cosmetic dermatology. Passionate about helping patients achieve healthy, beautiful skin through evidence-based treatments.',
      languages: ['Arabic', 'English', 'French'],
      gender: Gender.FEMALE,
      licenseNumber: 'MC-SAU-2024-004',
      qualifications: ['MBBS - American University of Beirut', 'MD Dermatology - Stanford University', 'Advanced Aesthetics Certification'],
      dateOfBirth: new Date('1987-02-14'),
      phoneNumber: '+966 50 444 5555'
    },
    {
      email: 'dr.youssef.ibrahim@billiant.health',
      firstName: 'يوسف (Youssef)',
      lastName: 'Ibrahim',
      specialization: ['Neurology', 'Neurosurgery'],
      experienceYears: 18,
      consultationFee: 350,
      bio: 'Highly experienced neurologist and neurosurgeon with expertise in treating complex neurological disorders, stroke, epilepsy, and performing advanced brain surgeries.',
      languages: ['Arabic', 'English'],
      gender: Gender.MALE,
      licenseNumber: 'MC-SAU-2024-005',
      qualifications: ['MBBS - Damascus University', 'MD Neurology - Columbia University', 'Fellowship in Neurosurgery - Cleveland Clinic'],
      dateOfBirth: new Date('1975-09-30'),
      phoneNumber: '+966 50 555 6666'
    },
    {
      email: 'dr.aisha.mahmoud@billiant.health',
      firstName: 'عائشة (Aisha)',
      lastName: 'Mahmoud',
      specialization: ['Obstetrics', 'Gynecology', 'Maternal-Fetal Medicine'],
      experienceYears: 14,
      consultationFee: 240,
      bio: 'Dedicated OB-GYN specializing in high-risk pregnancies and women\'s reproductive health. Committed to providing compassionate care throughout all stages of women\'s lives.',
      languages: ['Arabic', 'English', 'Urdu'],
      gender: Gender.FEMALE,
      licenseNumber: 'MC-SAU-2024-006',
      qualifications: ['MBBS - Cairo University', 'MD OB-GYN - Yale University', 'Board Certified Maternal-Fetal Medicine'],
      dateOfBirth: new Date('1980-06-22'),
      phoneNumber: '+966 50 666 7777'
    },
    {
      email: 'dr.khaled.mustafa@billiant.health',
      firstName: 'خالد (Khaled)',
      lastName: 'Mustafa',
      specialization: ['Psychiatry', 'Addiction Medicine'],
      experienceYears: 11,
      consultationFee: 260,
      bio: 'Compassionate psychiatrist with expertise in treating mood disorders, anxiety, PTSD, and substance abuse. Advocate for mental health awareness and holistic treatment approaches.',
      languages: ['Arabic', 'English', 'Spanish'],
      gender: Gender.MALE,
      licenseNumber: 'MC-SAU-2024-007',
      qualifications: ['MBBS - King Abdulaziz University', 'MD Psychiatry - Duke University', 'Addiction Medicine Certification'],
      dateOfBirth: new Date('1983-12-08'),
      phoneNumber: '+966 50 777 8888'
    },
    {
      email: 'dr.noor.ahmad@billiant.health',
      firstName: 'نور (Noor)',
      lastName: 'Ahmad',
      specialization: ['Ophthalmology', 'Retinal Surgery'],
      experienceYears: 13,
      consultationFee: 230,
      bio: 'Skilled ophthalmologist specializing in retinal diseases, cataract surgery, and laser eye procedures. Dedicated to preserving and restoring vision for patients of all ages.',
      languages: ['Arabic', 'English'],
      gender: Gender.FEMALE,
      licenseNumber: 'MC-SAU-2024-008',
      qualifications: ['MBBS - Jordan University', 'MD Ophthalmology - Moorfields Eye Hospital', 'Fellowship in Vitreoretinal Surgery'],
      dateOfBirth: new Date('1984-04-17'),
      phoneNumber: '+966 50 888 9999'
    },
    {
      email: 'dr.hassan.ali@billiant.health',
      firstName: 'حسن (Hassan)',
      lastName: 'Ali',
      specialization: ['General Medicine', 'Family Medicine'],
      experienceYears: 8,
      consultationFee: 150,
      bio: 'Friendly and approachable family physician providing comprehensive primary care for patients of all ages. Focused on preventive medicine and building long-term patient relationships.',
      languages: ['Arabic', 'English', 'Hindi'],
      gender: Gender.MALE,
      licenseNumber: 'MC-SAU-2024-009',
      qualifications: ['MBBS - King Faisal University', 'Board Certified Family Medicine', 'Diploma in Preventive Medicine'],
      dateOfBirth: new Date('1989-08-25'),
      phoneNumber: '+966 50 999 0000'
    },
    {
      email: 'dr.sara.zayed@billiant.health',
      firstName: 'سارة (Sara)',
      lastName: 'Zayed',
      specialization: ['Endocrinology', 'Diabetes Care'],
      experienceYears: 10,
      consultationFee: 210,
      bio: 'Expert endocrinologist specializing in diabetes management, thyroid disorders, and hormonal imbalances. Passionate about helping patients achieve optimal metabolic health.',
      languages: ['Arabic', 'English', 'French'],
      gender: Gender.FEMALE,
      licenseNumber: 'MC-SAU-2024-010',
      qualifications: ['MBBS - Ain Shams University', 'MD Endocrinology - University of Michigan', 'Certified Diabetes Educator'],
      dateOfBirth: new Date('1986-01-12'),
      phoneNumber: '+966 50 000 1111'
    }
  ];

  for (const doctor of doctors) {
    const doctorUser = await prisma.user.create({
      data: {
        email: doctor.email,
        passwordHash: demoPassword,
        role: UserRole.DOCTOR,
        isVerified: true,
        isActive: true,
        profile: {
          create: {
            firstName: doctor.firstName,
            lastName: doctor.lastName,
            dateOfBirth: doctor.dateOfBirth,
            gender: doctor.gender,
            phoneNumber: doctor.phoneNumber,
            address: 'Medical Center Complex',
            city: 'Riyadh',
            country: 'Saudi Arabia',
            postalCode: '11564',
          }
        },
        doctor: {
          create: {
            licenseNumber: doctor.licenseNumber,
            specialization: doctor.specialization,
            qualifications: doctor.qualifications,
            experienceYears: doctor.experienceYears,
            consultationFee: doctor.consultationFee,
            bio: doctor.bio,
            languages: doctor.languages,
            availableForOnline: true,
            isPublic: true,
            rating: 4.5 + Math.random() * 0.5, // Random rating between 4.5-5.0
            totalReviews: Math.floor(Math.random() * 100) + 50, // Random reviews 50-150
            isVerified: true,
          }
        }
      },
      include: {
        doctor: true
      }
    });

    // Create schedules for each doctor (Mon-Fri, 9 AM - 5 PM)
    if (doctorUser.doctor) {
      for (let day = 1; day <= 5; day++) {
        await prisma.doctorSchedule.create({
          data: {
            doctorId: doctorUser.doctor.id,
            dayOfWeek: day,
            startTime: '09:00',
            endTime: '17:00',
            isAvailable: true,
          }
        });
      }
    }

    console.log(`✅ Created: Dr. ${doctor.firstName} ${doctor.lastName} (${doctor.specialization.join(', ')})`);
  }

  // ======================
  // DEMO DOCTOR ACCOUNT
  // ======================
  console.log('\n👨‍⚕️ Creating demo doctor account...');
  const demoDoctorUser = await prisma.user.create({
    data: {
      email: 'doctor@demo.com',
      passwordHash: demoPassword,
      role: UserRole.DOCTOR,
      isVerified: true,
      isActive: true,
      profile: {
        create: {
          firstName: 'أحمد (Ahmed)',
          lastName: 'Al-Rashid',
          dateOfBirth: new Date('1980-03-15'),
          gender: Gender.MALE,
          phoneNumber: '+966 50 123 9999',
          address: 'Medical District',
          city: 'Riyadh',
          country: 'Saudi Arabia',
          postalCode: '11564',
        }
      },
      doctor: {
        create: {
          licenseNumber: 'MC-DEMO-001',
          specialization: ['General Medicine', 'Emergency Medicine'],
          qualifications: ['MBBS', 'MD General Medicine', 'Emergency Medicine Certification'],
          experienceYears: 15,
          consultationFee: 180,
          bio: 'Experienced general practitioner with a passion for emergency medicine and patient care. Available for both online and in-person consultations.',
          languages: ['Arabic', 'English'],
          availableForOnline: true,
          isPublic: true,
          rating: 4.8,
          totalReviews: 120,
          isVerified: true,
        }
      }
    },
    include: {
      doctor: true
    }
  });

  // Create schedule for demo doctor
  if (demoDoctorUser.doctor) {
    for (let day = 0; day <= 6; day++) {
      await prisma.doctorSchedule.create({
        data: {
          doctorId: demoDoctorUser.doctor.id,
          dayOfWeek: day,
          startTime: '08:00',
          endTime: '20:00',
          isAvailable: true,
        }
      });
    }
  }
  console.log('✅ Demo doctor created: doctor@demo.com / Demo123!\n');

  // ======================
  // ADMIN ACCOUNT
  // ======================
  console.log('🔐 Creating admin account...');
  await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: {
      email: 'admin@demo.com',
      passwordHash: demoPassword,
      role: UserRole.ADMIN,
      isVerified: true,
      isActive: true,
      profile: {
        create: {
          firstName: 'Admin',
          lastName: 'User',
          dateOfBirth: new Date('1985-01-01'),
          gender: Gender.MALE,
          phoneNumber: '+966 50 000 0000',
          city: 'Riyadh',
          country: 'Saudi Arabia',
        }
      }
    }
  });
  console.log('✅ Admin account created: admin@demo.com / Demo123!\n');

  console.log('='.repeat(50));
  console.log('🎉 Database seeding completed successfully!\n');
  console.log('📋 Demo Accounts Created:');
  console.log('─'.repeat(50));
  console.log('👤 Patient: patient@demo.com / Demo123!');
  console.log('👨‍⚕️  Doctor:  doctor@demo.com / Demo123!');
  console.log('🔐 Admin:   admin@demo.com / Demo123!');
  console.log('─'.repeat(50));
  console.log(`\n✅ Total Doctors Created: ${doctors.length + 1} (10 + 1 demo)\n`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
