import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

/**
 * Use the node-pg driver adapter.
 * Prisma's native engine fails with P1001 against Prisma Postgres on this network,
 * while the standard `pg` TCP+SSL client connects successfully.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private readonly pool: Pool;

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set in backend/.env');
    }

    const pool = new Pool({
      connectionString,
      // Prisma Postgres requires SSL; local certs are not needed for require mode
      ssl: /sslmode=require/i.test(connectionString)
        ? { rejectUnauthorized: false }
        : undefined,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 15_000,
    });

    const adapter = new PrismaPg(pool);
    super({ adapter });
    this.pool = pool;
  }

  async onModuleInit() {
    const maxAttempts = 5;
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await this.$connect();
        // Smoke query so we fail fast if credentials/network are wrong
        await this.$queryRaw`SELECT 1`;
        this.logger.log('Database connection established (pg adapter)');
        return;
      } catch (error) {
        lastError = error;
        const message = error instanceof Error ? error.message : String(error);
        this.logger.error(
          `Database connect attempt ${attempt}/${maxAttempts} failed: ${message}`,
        );
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 1500 * attempt));
        }
      }
    }

    this.logger.error(
      'Unable to reach PostgreSQL via pg adapter. Check DATABASE_URL / DIRECT_URL in backend/.env.',
    );
    throw lastError;
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.pool.end();
  }
}
