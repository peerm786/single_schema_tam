import { Injectable, Scope, Inject } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import type { FastifyRequest } from 'fastify';

@Injectable()
export class TenantContextService {
  constructor(
    @Inject(REQUEST)
    private readonly request: FastifyRequest,
  ) { }

  getTenant(): string {
    const tenant = (this.request.raw as any).tenant;

    if (!tenant) {
      throw new Error('Tenant not found');
    }

    return tenant.toUpperCase();
  }

  getSchema(): string {
    return `tam`;
  }

  /**
   * The value stored in the `trs_tenant_id` column for the current tenant,
   * e.g. "ct01". This is the single source of truth — every service should
   * derive tenant scoping from here instead of rebuilding the string inline.
   */
  getTenantId(): string {
    return this.getTenant().toLowerCase();
  }
}