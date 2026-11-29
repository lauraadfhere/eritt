import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const prisma = new PrismaClient();

async function testConnection() {
  console.log('🔄 Testing database connection...\n');
  
  try {
    // Test connection
    await prisma.$connect();
    console.log('✅ Database connection successful!\n');
    
    // Get database info
    const result = await prisma.$queryRaw`SELECT version()`;
    console.log('📊 Database Info:');
    console.log(result);
    console.log('');
    
    // Count existing tables
    const userCount = await prisma.user.count();
    const patientCount = await prisma.patient.count();
    const doctorCount = await prisma.doctor.count();
    
    console.log('📈 Database Statistics:');
    console.log(`   Users: ${userCount}`);
    console.log(`   Patients: ${patientCount}`);
    console.log(`   Doctors: ${doctorCount}`);
    console.log('');
    
    console.log('✅ All tests passed! Database is ready to use.');
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
