import { S3Client, ListBucketsCommand, PutObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables
dotenv.config();

const accountId = process.env.R2_ACCOUNT_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucketName = process.env.R2_BUCKET_NAME || 'billiant-healthcare-uploads';

console.log('🧪 Testing Cloudflare R2 Connection...\n');
console.log('📋 Configuration:');
console.log(`   Account ID: ${accountId?.substring(0, 8)}...`);
console.log(`   Bucket Name: ${bucketName}`);
console.log('');

const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: accessKeyId || '',
    secretAccessKey: secretAccessKey || '',
  },
});

async function testR2Connection() {
  try {
    // Test 1: List buckets
    console.log('✅ Test 1: Listing buckets...');
    const listBucketsCommand = new ListBucketsCommand({});
    const bucketsResponse = await s3Client.send(listBucketsCommand);
    console.log(`   Found ${bucketsResponse.Buckets?.length || 0} buckets`);
    bucketsResponse.Buckets?.forEach((bucket) => {
      console.log(`   - ${bucket.Name} (created: ${bucket.CreationDate})`);
    });
    console.log('');

    // Test 2: Create test file and upload
    console.log('✅ Test 2: Uploading test file...');
    const testContent = `Test file uploaded at ${new Date().toISOString()}`;
    const testKey = `test/test-${Date.now()}.txt`;
    
    const putCommand = new PutObjectCommand({
      Bucket: bucketName,
      Key: testKey,
      Body: Buffer.from(testContent),
      ContentType: 'text/plain',
      Metadata: {
        uploadedBy: 'test-script',
        uploadedAt: new Date().toISOString(),
      },
    });

    await s3Client.send(putCommand);
    console.log(`   ✓ File uploaded successfully: ${testKey}`);
    console.log(`   ✓ Public URL: ${process.env.R2_PUBLIC_URL}/${testKey}`);
    console.log('');

    // Test 3: List objects in bucket
    console.log('✅ Test 3: Listing files in bucket...');
    const listCommand = new ListObjectsV2Command({
      Bucket: bucketName,
      MaxKeys: 10,
    });

    const listResponse = await s3Client.send(listCommand);
    console.log(`   Found ${listResponse.KeyCount || 0} files`);
    listResponse.Contents?.forEach((obj, index) => {
      if (index < 5) { // Show only first 5
        console.log(`   ${index + 1}. ${obj.Key} (${(obj.Size || 0) / 1024} KB)`);
      }
    });
    if ((listResponse.KeyCount || 0) > 5) {
      console.log(`   ... and ${(listResponse.KeyCount || 0) - 5} more files`);
    }
    console.log('');

    console.log('='.repeat(60));
    console.log('🎉 All R2 tests passed successfully!');
    console.log('='.repeat(60));
    console.log('\n📦 R2 Storage Summary:');
    console.log(`   • Endpoint: https://${accountId}.r2.cloudflarestorage.com`);
    console.log(`   • Bucket: ${bucketName}`);
    console.log(`   • Public URL: ${process.env.R2_PUBLIC_URL}`);
    console.log(`   • Total Files: ${listResponse.KeyCount || 0}`);
    console.log('');
    console.log('✅ R2 is ready for media storage!');
    console.log('');

  } catch (error: any) {
    console.error('❌ R2 Test Failed:');
    console.error(error.message);
    if (error.Code) {
      console.error(`Error Code: ${error.Code}`);
    }
    process.exit(1);
  }
}

testR2Connection();
