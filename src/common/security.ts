import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException, createParamDecorator } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Role, Principal } from './domain';
export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user as Principal);
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwt: JwtService) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest(); const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (!token) throw new UnauthorizedException('Bearer token diperlukan');
    try { const payload = await this.jwt.verifyAsync(token, { secret: process.env.JWT_ACCESS_SECRET }); req.user = { userId: payload.sub, role: payload.role, unitId: payload.unitId, fullName: payload.fullName }; return true; }
    catch { throw new UnauthorizedException('Token tidak valid atau kedaluwarsa'); }
  }
}
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(ctx: ExecutionContext) { const roles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [ctx.getHandler(), ctx.getClass()]); if (!roles?.length) return true; const req = ctx.switchToHttp().getRequest(); if (!req.user) throw new UnauthorizedException(); if (!roles.includes(req.user.role)) throw new ForbiddenException(); return true; }
}
