import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { UserRole } from "@prisma/client";
import { IS_PUBLIC, ROLES_KEY, type AuthUser } from "./auth.decorators";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    const request = context.switchToHttp().getRequest<{ headers: { authorization?: string }; user?: AuthUser }>();
    const header = request.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      if (isPublic) return true;
      throw new UnauthorizedException("Sign in required");
    }

    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; email?: string; role: UserRole }>(token);
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        include: { roles: true },
      });
      if (!user || user.status === "DELETED" || user.status === "SUSPENDED") {
        throw new UnauthorizedException("Account is not active");
      }
      request.user = {
        id: user.id,
        email: user.email,
        role: user.primaryRole,
        roles: user.roles.map((entry) => entry.role),
      };
    } catch {
      if (isPublic) return true;
      throw new UnauthorizedException("Invalid or expired session");
    }

    const required = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (required?.length) {
      const roles = request.user?.roles ?? [];
      const allowed = required.some((role) => roles.includes(role) || request.user?.role === role);
      const superAdmin = roles.includes(UserRole.SUPER_ADMIN) || request.user?.role === UserRole.SUPER_ADMIN;
      if (!allowed && !superAdmin) throw new ForbiddenException("You do not have access to this resource");
    }
    return true;
  }
}
