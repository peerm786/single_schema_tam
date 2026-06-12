// =============================================================================
// src/seed/seed.service.ts
// =============================================================================
// Runs automatically on app startup (via AppModule).
// Creates a default Admin role and a default admin user ONLY if both
// the Role table and User table are empty.
// =============================================================================

import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { TenantPrismaService } from 'prisma/prisma.service';
import { TenantContextService } from 'prisma/tenant-context.service';
import { hashPassword } from 'src/tam_user_management/usersTable/utility/utility';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly tenantPrismaService: TenantPrismaService,
    private readonly tenantContextService: TenantContextService,
  ) { }

  getPrismaClient() {
    return this.tenantPrismaService.getClient(this.tenantContextService.getSchema());
  }

  // ---------------------------------------------------------------------------
  // Runs once automatically when NestJS app finishes bootstrapping
  // ---------------------------------------------------------------------------
  async onApplicationBootstrap(): Promise<void> {
    await this.seedDefaultData();
  }

  // ---------------------------------------------------------------------------
  // Main seed logic
  // ---------------------------------------------------------------------------
  private async seedDefaultData(): Promise<void> {
    try {
      const [roleCount, userCount] = await Promise.all([
        this.getPrismaClient().role.count(),
        this.getPrismaClient().user.count(),
      ]);

      // Only seed if BOTH tables are completely empty
      if (roleCount > 0 || userCount > 0) {
        this.logger.log(
          `Seed skipped — Role table has ${roleCount} record(s), User table has ${userCount} record(s).`,
        );
        return;
      }

      this.logger.log('Both tables are empty. Running initial seed...');

      // -----------------------------------------------------------------------
      // Step 1: Create the default Admin role with all permissions enabled
      // -----------------------------------------------------------------------
      const adminRole = await this.getPrismaClient().role.create({
        data: {
          role: 'admin',
          // All permissions ON (1 = enabled)
          release_management: 3,
          opr_matrix: 3,
          system_setup: 3,
          process_flow_setup: 3,
          rule_setup: 3,
          user_management: 3,
          schedular: 3,
          communication: 3,
          change_approval: 3,
          logs: 3,
          // Audit fields
          trs_created_by: 'SYSTEM',
          trs_modified_by: 'SYSTEM',
        },
      });

      this.logger.log(
        `✅ Default role created — role_id: ${adminRole.role_id}, role: "${adminRole.role}"`,
      );

      // -----------------------------------------------------------------------
      // Step 2: Create the default admin user and link to the role above
      // -----------------------------------------------------------------------
      // Password should already be hashed — set DEFAULT_ADMIN_PASSWORD in .env
      // as a bcrypt hash. Example (bcrypt, 10 rounds) of "Admin@1234":
      //   $2b$10$Xk9v8mQw1zL3nP5rT7uYOeJhKdFgBsVcWyEiAoMpNqRlZxHtUjCv
      // -----------------------------------------------------------------------
      const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD;

      if (!adminPassword) {
        this.logger.error(
          '❌ DEFAULT_ADMIN_PASSWORD is not set in .env — admin user not created.',
        );
        return;
      }

      const adminUser = await this.getPrismaClient().user.create({
        data: {
          loginId: process.env.DEFAULT_ADMIN_LOGINID ?? 'admin',
          firstName: process.env.DEFAULT_ADMIN_FIRSTNAME ?? 'Admin',
          lastName: process.env.DEFAULT_ADMIN_LASTNAME ?? 'A',
          email: process.env.DEFAULT_ADMIN_EMAIL ?? 'support@torus.tech',
          password: hashPassword(adminPassword),
          // Link to the role we just created
          roleId: adminRole.role_id,
          // Audit fields
          trs_created_by: 'SYSTEM',
          trs_modified_by: 'SYSTEM',
        },
      });

      this.logger.log(
        `✅ Default admin user created — user_id: ${adminUser.user_id}, loginId: "${adminUser.loginId}", email: "${adminUser.email}"`,
      );

      this.logger.log('🎉 Initial seed completed successfully.');
    } catch (error) {
      this.logger.error('❌ Seed failed:', error);
      // We log but do NOT crash the app — seeding is non-critical at runtime
    }
  }
}
