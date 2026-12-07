import 'reflect-metadata';
import { Controller, Get, ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { UserRole } from '@prisma/client';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { Permissions, Permission } from '../src/auth/permissions.decorator';
import { ResourceAccess } from '../src/auth/resource-access.decorator';
import type { AuthenticatedRequest } from '../src/auth/auth.types';
import { ResourceAuthorizationService } from '../src/auth/resource-authorization.service';
import { Roles } from '../src/auth/roles.decorator';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/database/prisma.service';

const testSessionToken = 'rbac-test-session-token';
const testSessionTokenHash = createHash('sha256').update(testSessionToken).digest('hex');

@Controller('authorization-test')
class AuthorizationTestController {
  @Get('landlord')
  @Roles(UserRole.LANDLORD)
  landlordOnly() {
    return { access: 'landlord' };
  }

  @Get('admin')
  @Permissions(Permission.ADMIN_ACCESS)
  adminOnly() {
    return { access: 'admin' };
  }

  @Get('resource/:resourceId')
  @ResourceAccess('test.resource')
  resourceScoped() {
    return { access: 'resource' };
  }

  @Get('unregistered')
  @ResourceAccess('test.unregistered')
  unregisteredResourcePolicy() {
    return { access: 'unregistered' };
  }
}

describe('DwellSafe API endpoints', () => {
  let app: INestApplication;
  let activeSession: {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    revokedAt: Date | null;
    user: { isDisabled: boolean; roles: Array<{ role: UserRole }> };
  } | null;
  const prismaMock = {
    $queryRaw: jest.fn().mockResolvedValue([{ result: 1 }]),
    $disconnect: jest.fn(),
    session: {
      findUnique: jest.fn(({ where }: { where: { tokenHash: string } }) =>
        activeSession?.tokenHash === where.tokenHash ? activeSession : null),
      updateMany: jest.fn(({ where, data }: {
        where: { id: string; revokedAt: null };
        data: { revokedAt: Date };
      }) => {
        if (activeSession?.id === where.id && activeSession.revokedAt === where.revokedAt) {
          activeSession.revokedAt = data.revokedAt;
          return { count: 1 };
        }
        return { count: 0 };
      }),
    },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [AuthorizationTestController],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }));
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
    app.get(ResourceAuthorizationService).register(
      'test.resource',
      (requestContext: AuthenticatedRequest) =>
        requestContext.auth?.roles.includes(UserRole.LANDLORD) === true
        && requestContext.params.resourceId === 'property-1',
    );
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  beforeEach(() => {
    activeSession = null;
  });

  function signInAs(...roles: UserRole[]) {
    activeSession = {
      id: 'session-1',
      userId: 'user-1',
      tokenHash: testSessionTokenHash,
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
      user: { isDisabled: false, roles: roles.map((role) => ({ role })) },
    };
    return `dwellsafe_session=${testSessionToken}`;
  }

  it('returns application and database health', async () => {
    const response = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(response.body).toEqual(expect.objectContaining({
      status: 'ok',
      service: 'dwellsafe-backend',
      database: { status: 'connected' },
    }));
    expect(response.body.timestamp).toEqual(expect.any(String));
  });

  it('requires a server session for the current-user endpoint', async () => {
    await request(app.getHttpServer()).get('/api/auth/me').expect(401);
  });

  it('rejects invalid and expired sessions', async () => {
    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', 'dwellsafe_session=unknown-token')
      .expect(401);

    signInAs(UserRole.TENANT);
    if (activeSession) activeSession.expiresAt = new Date(Date.now() - 1);
    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', `dwellsafe_session=${testSessionToken}`)
      .expect(401);
  });

  it('derives current-user roles from the verified session without exposing session data', async () => {
    const cookie = signInAs(UserRole.LANDLORD);
    const response = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookie)
      .expect(200);

    expect(response.body).toEqual({
      user: { userId: 'user-1', roles: [UserRole.LANDLORD] },
    });
    expect(JSON.stringify(response.body)).not.toContain(testSessionToken);
    expect(JSON.stringify(response.body)).not.toContain(testSessionTokenHash);
  });

  it('denies protected endpoints to unauthenticated callers', async () => {
    await request(app.getHttpServer()).get('/api/authorization-test/landlord').expect(401);
    await request(app.getHttpServer()).get('/api/authorization-test/admin').expect(401);
  });

  it('does not allow public registration to assign the administrator role', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'admin@example.com',
        displayName: 'Untrusted admin',
        password: 'a long test password',
        role: UserRole.ADMIN,
      })
      .expect(400);
  });

  it('allows only the required role on role-protected endpoints', async () => {
    await request(app.getHttpServer())
      .get('/api/authorization-test/landlord')
      .set('Cookie', signInAs(UserRole.TENANT))
      .expect(403);

    const response = await request(app.getHttpServer())
      .get('/api/authorization-test/landlord')
      .set('Cookie', signInAs(UserRole.LANDLORD))
      .expect(200);
    expect(response.body).toEqual({ access: 'landlord' });
  });

  it('enforces administrator permissions independently of request-supplied role claims', async () => {
    await request(app.getHttpServer())
      .get('/api/authorization-test/admin')
      .set('Cookie', signInAs(UserRole.LANDLORD))
      .set('x-user-role', UserRole.ADMIN)
      .expect(403);

    const response = await request(app.getHttpServer())
      .get('/api/authorization-test/admin')
      .set('Cookie', signInAs(UserRole.ADMIN))
      .expect(200);
    expect(response.body).toEqual({ access: 'admin' });
  });

  it('runs registered resource policies and denies unknown resources', async () => {
    await request(app.getHttpServer())
      .get('/api/authorization-test/unregistered')
      .set('Cookie', signInAs(UserRole.LANDLORD))
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/authorization-test/resource/property-1')
      .set('Cookie', signInAs(UserRole.TENANT))
      .expect(403);

    await request(app.getHttpServer())
      .get('/api/authorization-test/resource/property-2')
      .set('Cookie', signInAs(UserRole.LANDLORD))
      .expect(403);

    const response = await request(app.getHttpServer())
      .get('/api/authorization-test/resource/property-1')
      .set('Cookie', signInAs(UserRole.LANDLORD))
      .expect(200);
    expect(response.body).toEqual({ access: 'resource' });
  });

  it('revokes a session on logout and rejects its reuse', async () => {
    const cookie = signInAs(UserRole.TENANT);
    await request(app.getHttpServer())
      .post('/api/auth/logout')
      .set('Cookie', cookie)
      .expect(204);

    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookie)
      .expect(401);
  });

  it('preserves the demo listings API response structure', async () => {
    const response = await request(app.getHttpServer()).get('/api/listings').expect(200);
    expect(response.body).toHaveLength(3);
    expect(response.body[0]).toEqual(expect.objectContaining({
      id: 'LS-1001',
      status: 'Demo listing — not verified',
      available: true,
    }));
  });

  it('distinguishes demo counts from production verification decisions', async () => {
    const response = await request(app.getHttpServer()).get('/api/verification-status').expect(200);
    expect(response.body).toEqual(expect.objectContaining({
      totalListings: 3,
      verified: 0,
      pending: 0,
      demo: 3,
      dataSource: 'demo-provider',
      productionVerification: expect.objectContaining({ status: 'not_implemented' }),
    }));
  });
});
