import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { Req } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator';
import { ResourceAccess } from '../auth/resource-access.decorator';
import { PrismaService } from '../database/prisma.service';
import {
  CreatePropertyDto,
  GrantPropertyAgentAuthorizationDto,
  UpdatePropertyDto,
} from './property.dto';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

@ApiTags('properties')
@Controller('properties')
export class PropertyController {
  constructor(private readonly prisma: PrismaService) {}

  @Post()
  @Roles(UserRole.LANDLORD, UserRole.ADMIN)
  @ResourceAccess('property.create')
  @ApiOperation({ summary: 'Create a property owned by the authenticated landlord' })
  async create(@Req() request: AuthenticatedRequest, @Body() dto: CreatePropertyDto) {
    const actor = request.auth!;
    if (actor.roles.includes(UserRole.ADMIN) && !actor.roles.includes(UserRole.LANDLORD)) {
      throw new ForbiddenException('Administrators may not create ownership through this endpoint.');
    }
    return this.prisma.propertyListing.create({
      data: {
        title: dto.title,
        location: dto.location,
        annualRent: dto.annualRent,
        bedrooms: dto.bedrooms ?? 0,
        bathrooms: dto.bathrooms ?? 0,
        isAvailable: dto.isAvailable ?? true,
        landlordId: actor.userId,
      },
    });
  }

  @Get()
  async listMine(@Req() request: AuthenticatedRequest) {
    const actor = request.auth!;
    if (actor.roles.includes(UserRole.ADMIN)) {
      return this.prisma.propertyListing.findMany({
        orderBy: { createdAt: 'desc' },
      });
    }
    if (actor.roles.includes(UserRole.LANDLORD)) {
      return this.prisma.propertyListing.findMany({
        where: { landlordId: actor.userId },
        orderBy: { createdAt: 'desc' },
      });
    }
    if (actor.roles.includes(UserRole.AGENT)) {
      return this.prisma.propertyListing.findMany({
        where: {
          agentAuthorizations: {
            some: {
              agentUserId: actor.userId,
              status: 'ACTIVE',
              permissions: { has: 'READ' },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }
    throw new ForbiddenException('This account cannot manage properties.');
  }

  @Get(':propertyId')
  @ResourceAccess('property.read')
  async getOne(@Param('propertyId') propertyId: string) {
    const property = await this.prisma.propertyListing.findUnique({
      where: { id: propertyId },
      include: { images: true, agentAuthorizations: true },
    });
    if (!property) throw new NotFoundException('Property not found.');
    return property;
  }

  @Patch(':propertyId')
  @ResourceAccess('property.update')
  async update(
    @Param('propertyId') propertyId: string,
    @Body() dto: UpdatePropertyDto,
  ) {
    const property = await this.prisma.propertyListing.findUnique({
      where: { id: propertyId },
      select: { id: true },
    });
    if (!property) throw new NotFoundException('Property not found.');
    return this.prisma.propertyListing.update({
      where: { id: propertyId },
      data: dto,
    });
  }

  @Delete(':propertyId')
  @ResourceAccess('property.delete')
  async remove(@Param('propertyId') propertyId: string) {
    const property = await this.prisma.propertyListing.findUnique({
      where: { id: propertyId },
      select: { id: true },
    });
    if (!property) throw new NotFoundException('Property not found.');
    return this.prisma.propertyListing.delete({ where: { id: propertyId } });
  }

  @Post(':propertyId/agents/:agentUserId')
  @Roles(UserRole.LANDLORD, UserRole.ADMIN)
  @ResourceAccess('property.agent_authorize')
  async grantAgent(
    @Req() request: AuthenticatedRequest,
    @Param('propertyId') propertyId: string,
    @Param('agentUserId') agentUserId: string,
    @Body() dto: GrantPropertyAgentAuthorizationDto,
  ) {
    const property = await this.prisma.propertyListing.findUnique({
      where: { id: propertyId },
      select: { landlordId: true },
    });
    if (!property) throw new NotFoundException('Property not found.');

    if (
      !request.auth?.roles.includes(UserRole.ADMIN)
      && property.landlordId !== request.auth?.userId
    ) {
      throw new ForbiddenException('Only the property owner or an administrator may authorize agents.');
    }

    const agent = await this.prisma.user.findUnique({
      where: { id: agentUserId },
      include: { roles: { select: { role: true } } },
    });
    if (!agent || agent.isDisabled || !agent.roles.some(({ role }) => role === UserRole.AGENT)) {
      throw new ForbiddenException('Agent user is missing, disabled, or does not have the agent role.');
    }

    return this.prisma.propertyAgentAuthorization.upsert({
      where: {
        propertyId_agentUserId: { propertyId, agentUserId },
      },
      create: {
        propertyId,
        agentUserId,
        authorizedByUserId: request.auth!.userId,
        role: 'AUTHORIZED_AGENT',
        status: 'ACTIVE',
        permissions: dto.permissions,
      },
      update: {
        authorizedByUserId: request.auth!.userId,
        status: 'ACTIVE',
        permissions: dto.permissions,
      },
    });
  }

  @Delete(':propertyId/agents/:agentUserId')
  @Roles(UserRole.LANDLORD, UserRole.ADMIN)
  @ResourceAccess('property.agent_authorize')
  async revokeAgent(
    @Req() request: AuthenticatedRequest,
    @Param('propertyId') propertyId: string,
    @Param('agentUserId') agentUserId: string,
  ) {
    const property = await this.prisma.propertyListing.findUnique({
      where: { id: propertyId },
      select: { landlordId: true },
    });
    if (!property) throw new NotFoundException('Property not found.');
    if (
      !request.auth?.roles.includes(UserRole.ADMIN)
      && property.landlordId !== request.auth?.userId
    ) {
      throw new ForbiddenException('Only the property owner or an administrator may revoke agents.');
    }

    const authorization = await this.prisma.propertyAgentAuthorization.findUnique({
      where: { propertyId_agentUserId: { propertyId, agentUserId } },
    });
    if (!authorization) throw new NotFoundException('Agent authorization not found.');
    return this.prisma.propertyAgentAuthorization.update({
      where: { id: authorization.id },
      data: { status: 'REVOKED', permissions: [] },
    });
  }

  @Patch(':propertyId/listing')
  @ResourceAccess('listing.manage')
  async manageListing(@Param('propertyId') propertyId: string, @Body() dto: UpdatePropertyDto) {
    const property = await this.prisma.propertyListing.findUnique({
      where: { id: propertyId },
      select: { id: true },
    });
    if (!property) throw new NotFoundException('Property or listing not found.');
    return this.prisma.propertyListing.update({
      where: { id: propertyId },
      data: dto,
    });
  }
}
