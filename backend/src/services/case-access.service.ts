import { prisma } from "../config/prisma";
import { UserRole } from "@prisma/client";

export async function getCaseAccessFilter(
  userId: string,
  role: UserRole
) {
  // Administrators can access all cases.
  if (
    role === UserRole.SUPER_ADMIN ||
    role === UserRole.CITY_ADMIN
  ) {
    return {};
  }

  // Get the user's department.
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      departmentId: true,
    },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  // Department administrators can access
  // cases belonging to their department.
  if (role === UserRole.DEPARTMENT_ADMIN) {
    if (!user.departmentId) {
      return {
        id: {
          equals: "__NO_ACCESS__",
        },
      };
    }

    return {
      departmentId: user.departmentId,
    };
  }

  // Supervisors can access cases assigned
  // to them or cases belonging to their department.
  if (role === UserRole.SUPERVISOR) {
    if (!user.departmentId) {
      return {
        assignments: {
          some: {
            assignedToId: userId,
            unassignedAt: null,
          },
        },
      };
    }

    return {
      OR: [
        {
          departmentId: user.departmentId,
        },
        {
          assignments: {
            some: {
              assignedToId: userId,
              unassignedAt: null,
            },
          },
        },
      ],
    };
  }

  // Officers and field workers can only access
  // cases currently assigned to them.
  if (
    role === UserRole.OFFICER ||
    role === UserRole.FIELD_WORKER
  ) {
    return {
      assignments: {
        some: {
          assignedToId: userId,
          unassignedAt: null,
        },
      },
    };
  }

  // Citizens can only access cases belonging
  // to their own citizen profile.
  if (role === UserRole.CITIZEN) {
    return {
      citizen: {
        userId,
      },
    };
  }

  // Unknown role -> no access.
  return {
    id: {
      equals: "__NO_ACCESS__",
    },
  };
}