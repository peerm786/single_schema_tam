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
    return `${this.getTenant().toLowerCase()}_tam`;
  }
}