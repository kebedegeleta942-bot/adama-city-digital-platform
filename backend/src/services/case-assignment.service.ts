import { prisma } from "../config/prisma";
import {
  CaseStatus,
  NotificationType,
  UserRole,
} from "@prisma/client";
import { createNotification } from "./notification.service";
import { getCaseAccessFilter } from "./case-access.service";

export interface AssignCaseInput {
  caseId: string;
  assignedToId: string;
  assignedById: string;
  assignedByRole: UserRole;
  notes?: string;
}

export async function assignCase(
  input: AssignCaseInput
) {
  // ======================================================
  // VERIFY ASSIGNING USER
  // ======================================================

  const assigningUser = await prisma.user.findUnique({
    where: {
      id: input.assignedById,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      departmentId: true,
    },
  });

  if (!assigningUser || !assigningUser.isActive) {
    throw new Error("ASSIGNER_NOT_FOUND");
  }

  // ======================================================
  // VERIFY CASE EXISTS AND USER CAN ACCESS IT
  // ======================================================

  const accessFilter = await getCaseAccessFilter(
    input.assignedById,
    input.assignedByRole
  );

  const caseRecord = await prisma.case.findFirst({
    where: {
      AND: [
        {
          id: input.caseId,
        },
        accessFilter,
      ],
    },

    select: {
      id: true,
      caseNumber: true,
      title: true,
      status: true,

      departmentId: true,

      citizen: {
        select: {
          userId: true,
        },
      },
    },
  });

  if (!caseRecord) {
    throw new Error("CASE_NOT_FOUND");
  }

  // ======================================================
  // VERIFY ASSIGNEE
  // ======================================================

  const assignee = await prisma.user.findUnique({
    where: {
      id: input.assignedToId,
    },

    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      isActive: true,
      departmentId: true,
    },
  });

  if (!assignee || !assignee.isActive) {
    throw new Error("ASSIGNEE_NOT_FOUND");
  }

  // Only operational users can receive assignments.
  if (
    assignee.role !== UserRole.OFFICER &&
    assignee.role !== UserRole.FIELD_WORKER &&
    assignee.role !== UserRole.SUPERVISOR
  ) {
    throw new Error("INVALID_ASSIGNEE_ROLE");
  }

  // ======================================================
  // DEPARTMENT ACCESS CONTROL
  // ======================================================

  // Department administrators and supervisors should
  // normally assign within their own department.
  if (
    input.assignedByRole === UserRole.DEPARTMENT_ADMIN ||
    input.assignedByRole === UserRole.SUPERVISOR
  ) {
    if (
      assigningUser.departmentId &&
      assignee.departmentId &&
      assigningUser.departmentId !== assignee.departmentId
    ) {
      throw new Error("ASSIGNEE_WRONG_DEPARTMENT");
    }
  }

  // ======================================================
  // PREVENT INVALID ASSIGNMENT
  // ======================================================

  if (
    caseRecord.status === CaseStatus.CLOSED ||
    caseRecord.status === CaseStatus.CANCELLED
  ) {
    throw new Error("CASE_NOT_ASSIGNABLE");
  }

  // ======================================================
  // TRANSACTION
  // ======================================================

  const assignment = await prisma.$transaction(
    async (tx) => {
      // Close current active assignment.
      await tx.caseAssignment.updateMany({
        where: {
          caseId: input.caseId,
          unassignedAt: null,
        },

        data: {
          unassignedAt: new Date(),
        },
      });

      // Create new assignment.
      const newAssignment =
        await tx.caseAssignment.create({
          data: {
            caseId: input.caseId,

            assignedToId: input.assignedToId,

            ...(input.notes !== undefined && {
              notes: input.notes,
            }),
          },

          include: {
            assignedTo: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
              },
            },
          },
        });

      // Update case status.
      await tx.case.update({
        where: {
          id: input.caseId,
        },

        data: {
          status: CaseStatus.ASSIGNED,
        },
      });

      // Create history record.
      await tx.caseHistory.create({
        data: {
          caseId: input.caseId,

          status: CaseStatus.ASSIGNED,

          note:
            `Case assigned to ` +
            `${assignee.firstName} ${assignee.lastName}.` +
            (input.notes
              ? ` Note: ${input.notes}`
              : ""),

          changedById: input.assignedById,
        },
      });

      return newAssignment;
    }
  );

  // ======================================================
  // NOTIFICATIONS
  // ======================================================

  await createNotification({
    userId: assignee.id,

    type: NotificationType.CASE_ASSIGNED,

    title: "New Case Assigned",

    message:
      `Case ${caseRecord.caseNumber} ` +
      `has been assigned to you.`,
  });

  await createNotification({
    userId: caseRecord.citizen.userId,

    type: NotificationType.CASE_ASSIGNED,

    title: "Case Assigned",

    message:
      `Your case ${caseRecord.caseNumber} ` +
      `has been assigned for follow-up.`,
  });

  return assignment;
}