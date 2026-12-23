import { UserRole } from "@prisma/client";

export type FrontendRole = "candidate" | "employer" | "consultancy" | "publisher" | "admin" | "superadmin";

export const toFrontendRole = (role: UserRole): FrontendRole => {
  switch (role) {
    case "EMPLOYER":
      return "employer";
    case "CONSULTANCY":
      return "consultancy";
    case "PUBLISHER":
      return "publisher";
    case "ADMIN":
    case "MODERATOR":
      return "admin";
    case "SUPER_ADMIN":
      return "superadmin";
    default:
      return "candidate";
  }
};

export const fromFrontendRole = (role: string): UserRole => {
  switch (role) {
    case "employer":
      return UserRole.EMPLOYER;
    case "consultancy":
      return UserRole.CONSULTANCY;
    case "publisher":
      return UserRole.PUBLISHER;
    case "admin":
      return UserRole.ADMIN;
    case "superadmin":
      return UserRole.SUPER_ADMIN;
    default:
      return UserRole.CANDIDATE;
  }
};

export const ADMIN_ROLES: UserRole[] = [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.MODERATOR];
