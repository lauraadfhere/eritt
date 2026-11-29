/**
 * Authentication Test Script
 * Tests login and signup functionality with demo credentials
 * Run: npx ts-node test-auth.ts
 */

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function testDatabaseConnection() {
  console.log('\n🔍 Testing Database Connection...');
  try {
    await prisma.$connect();
    console.log('✅ Database connection successful');
    
    const userCount = await prisma.user.count();
    console.log(`📊 Total users in database: ${userCount}`);
    
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

async function testLoginCredentials() {
  console.log('\n🔐 Testing Demo Login Credentials...');
  
  const testAccounts = [
    { email: 'patient@demo.com', password: 'Demo123!', role: 'PATIENT' },
    { email: 'doctor@demo.com', password: 'Demo123!', role: 'DOCTOR' },
    { email: 'admin@demo.com', password: 'Demo123!', role: 'ADMIN' },
  ];

  for (const account of testAccounts) {
    console.log(`\n👤 Testing: ${account.email}`);
    
    try {
      // Find user
      const user = await prisma.user.findUnique({
        where: { email: account.email },
        include: { profile: true },
      });

      if (!user) {
        console.log(`   ❌ User not found in database`);
        continue;
      }

      console.log(`   ✅ User found: ${user.id}`);
      console.log(`   📝 Role: ${user.role}`);
      console.log(`   ✉️  Email: ${user.email}`);
      console.log(`   ✓  Verified: ${user.isVerified}`);
      console.log(`   ✓  Active: ${user.isActive}`);

      // Test password
      const isPasswordValid = await bcrypt.compare(account.password, user.passwordHash);
      
      if (isPasswordValid) {
        console.log(`   ✅ Password verification: SUCCESS`);
      } else {
        console.log(`   ❌ Password verification: FAILED`);
        console.log(`   💡 Password hash in DB: ${user.passwordHash.substring(0, 20)}...`);
      }

      // Check profile
      if (user.profile) {
        console.log(`   ✅ Profile exists: ${user.profile.firstName} ${user.profile.lastName}`);
      } else {
        console.log(`   ⚠️  No profile found`);
      }

    } catch (error) {
      console.error(`   ❌ Error testing ${account.email}:`, error);
    }
  }
}

async function testAuthModule() {
  console.log('\n🔧 Testing Auth Module Components...');
  
  // Test bcrypt
  try {
    const testPassword = 'Demo123!';
    const hash = await bcrypt.hash(testPassword, 10);
    const isValid = await bcrypt.compare(testPassword, hash);
    
    if (isValid) {
      console.log('✅ bcrypt is working correctly');
    } else {
      console.log('❌ bcrypt verification failed');
    }
  } catch (error) {
    console.error('❌ bcrypt error:', error);
  }

  // Test Prisma queries
  try {
    const users = await prisma.user.findMany({
      take: 3,
      select: {
        email: true,
        role: true,
        isActive: true,
        isVerified: true,
      },
    });
    console.log('✅ Prisma queries working');
    console.log(`   Found ${users.length} users:`, users.map(u => u.email).join(', '));
  } catch (error) {
    console.error('❌ Prisma query error:', error);
  }
}

async function simulateLogin(email: string, password: string) {
  console.log(`\n🔐 Simulating Login: ${email}`);
  
  try {
    // Step 1: Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user) {
      console.log('❌ FAILED: User not found');
      return false;
    }
    console.log('✅ Step 1: User found');

    // Step 2: Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      console.log('❌ FAILED: Invalid password');
      return false;
    }
    console.log('✅ Step 2: Password verified');

    // Step 3: Check account status
    if (!user.isActive) {
      console.log('❌ FAILED: Account is inactive');
      return false;
    }
    console.log('✅ Step 3: Account is active');

    // Step 4: Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    console.log('✅ Step 4: Last login updated');

    // Success!
    console.log('🎉 LOGIN SUCCESSFUL!');
    console.log('   User ID:', user.id);
    console.log('   Name:', user.profile?.firstName, user.profile?.lastName);
    console.log('   Role:', user.role);
    console.log('   Verified:', user.isVerified);
    
    return true;
  } catch (error) {
    console.error('❌ Login simulation error:', error);
    return false;
  }
}

async function runDiagnostics() {
  console.log('╔═══════════════════════════════════════════════╗');
  console.log('║   BILLIANT Authentication Diagnostic Tool     ║');
  console.log('╚═══════════════════════════════════════════════╝');

  // Test 1: Database Connection
  const dbConnected = await testDatabaseConnection();
  if (!dbConnected) {
    console.log('\n❌ Cannot proceed without database connection');
    await prisma.$disconnect();
    process.exit(1);
  }

  // Test 2: Auth Module Components
  await testAuthModule();

  // Test 3: Demo Credentials
  await testLoginCredentials();

  // Test 4: Simulate Full Login Flow
  await simulateLogin('patient@demo.com', 'Demo123!');

  console.log('\n╔═══════════════════════════════════════════════╗');
  console.log('║              Diagnostics Complete             ║');
  console.log('╚═══════════════════════════════════════════════╝\n');

  await prisma.$disconnect();
}

// Run diagnostics
runDiagnostics()
  .catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
