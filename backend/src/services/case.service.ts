import { prisma } from "../config/prisma";
import {
  CasePriority,
  CaseStatus,
  NotificationType,
  UserRole,
  Prisma,
} from "@prisma/client";
import { createNotification } from "./notification.service";
import { getCaseAccessFilter } from "./case-access.service";

export interface CreateCaseInput {
  title: string;
  description: string;
  citizenId: string;
  categoryId: string;
  departmentId?: string;
  kebeleId?: string;
  priority?: CasePriority;
  latitude?: number;
  longitude?: number;
  address?: string;
}

export interface UpdateCaseInput {
  title?: string;
  description?: string;
  priority?: CasePriority;
  departmentId?: string | null;
  kebeleId?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
  status?: CaseStatus;
}

function generateCaseNumber(): string {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(1000 + Math.random() * 9000);

  return `ADM-${timestamp}-${random}`;
}

function isValidStatusTransition(
  currentStatus: CaseStatus,
  newStatus: CaseStatus
): boolean {
  const allowedTransitions: Record<
    CaseStatus,
    CaseStatus[]
  > = {
    [CaseStatus.SUBMITTED]: [
      CaseStatus.UNDER_REVIEW,
      CaseStatus.REJECTED,
      CaseStatus.CANCELLED,
    ],

    [CaseStatus.UNDER_REVIEW]: [
      CaseStatus.ASSIGNED,
      CaseStatus.REJECTED,
      CaseStatus.CANCELLED,
    ],

    [CaseStatus.ASSIGNED]: [
      CaseStatus.IN_PROGRESS,
      CaseStatus.PENDING,
      CaseStatus.CANCELLED,
    ],

    [CaseStatus.IN_PROGRESS]: [
      CaseStatus.PENDING,
      CaseStatus.COMPLETED,
      CaseStatus.CANCELLED,
    ],

    [CaseStatus.PENDING]: [
      CaseStatus.IN_PROGRESS,
      CaseStatus.COMPLETED,
      CaseStatus.CANCELLED,
    ],

    [CaseStatus.COMPLETED]: [
      CaseStatus.VERIFIED,
      CaseStatus.REJECTED,
    ],

    [CaseStatus.VERIFIED]: [
      CaseStatus.CLOSED,
    ],

    [CaseStatus.REJECTED]: [
      CaseStatus.UNDER_REVIEW,
      CaseStatus.CANCELLED,
    ],

    [CaseStatus.CLOSED]: [],

    [CaseStatus.CANCELLED]: [],
  };

  return allowedTransitions[currentStatus].includes(
    newStatus
  );
}

async function notifyCaseCreated(
  caseNumber: string,
  title: string,
  departmentId?: string
) {
  const recipients = await prisma.user.findMany({
    where: {
      isActive: true,
      OR: [
        {
          role: UserRole.SUPER_ADMIN,
        },
        {
          role: UserRole.CITY_ADMIN,
        },
        ...(departmentId
          ? [
              {
                role: UserRole.DEPARTMENT_ADMIN,
                departmentId,
              },
              {
                role: UserRole.SUPERVISOR,
                departmentId,
              },
            ]
          : []),
      ],
    },
    select: {
      id: true,
    },
  });

  if (recipients.length === 0) {
    return;
  }

  await prisma.notification.createMany({
    data: recipients.map((recipient) => ({
      userId: recipient.id,
      type: NotificationType.CASE_CREATED,
      title: "New Case Submitted",
      message: `A new case (${caseNumber}) has been submitted: ${title}`,
    })),
  });
}

// ======================================================
// LIST CASES WITH ACCESS CONTROL
// ======================================================

export async function listCases(
  userId: string,
  role: string
) {
  const accessFilter = await getCaseAccessFilter(
    userId,
    role as UserRole
  );

  return prisma.case.findMany({
    where: accessFilter,

    orderBy: {
      submittedAt: "desc",
    },

    include: {
      citizen: {
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
        },
      },

      category: true,

      department: true,

      kebele: {
        include: {
          subCity: true,
        },
      },

      assignments: {
        where: {
          unassignedAt: null,
        },

        include: {
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      },
    },
  });
}

// ======================================================
// GET SINGLE CASE WITH ACCESS CONTROL
// ======================================================

export async function getCaseById(
  id: string,
  userId: string,
  role: string
) {
  const accessFilter = await getCaseAccessFilter(
    userId,
    role as UserRole
  );

  const where: Prisma.CaseWhereInput = {
    AND: [
      {
        id,
      },
      accessFilter,
    ],
  };

  return prisma.case.findFirst({
    where,

    include: {
      citizen: {
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
        },
      },

      category: true,

      department: true,

      kebele: {
        include: {
          subCity: true,
        },
      },

      assignments: {
        include: {
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },

        orderBy: {
          assignedAt: "desc",
        },
      },

      history: {
        include: {
          changedBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },
      },

      comments: {
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },
      },

      attachments: true,
    },
  });
}

// ======================================================
// CREATE CASE
// ======================================================

export async function createCase(
  input: CreateCaseInput
) {
  const caseNumber = generateCaseNumber();

  const citizen =
    await prisma.citizenProfile.findUnique({
      where: {
        userId: input.citizenId,
      },

      select: {
        id: true,
        userId: true,
      },
    });

  if (!citizen) {
    throw new Error("Citizen profile not found.");
  }

  const createdCase = await prisma.case.create({
    data: {
      caseNumber,
      title: input.title,
      description: input.description,

      citizenId: citizen.id,

      categoryId: input.categoryId,

      ...(input.departmentId !== undefined && {
        departmentId: input.departmentId,
      }),

      ...(input.kebeleId !== undefined && {
        kebeleId: input.kebeleId,
      }),

      priority:
        input.priority ?? CasePriority.MEDIUM,

      ...(input.latitude !== undefined && {
        latitude: input.latitude,
      }),

      ...(input.longitude !== undefined && {
        longitude: input.longitude,
      }),

      ...(input.address !== undefined && {
        address: input.address,
      }),

      history: {
        create: {
          status: CaseStatus.SUBMITTED,
          note: "Case submitted.",
          changedById: citizen.userId,
        },
      },
    },

    include: {
      category: true,

      department: true,

      kebele: {
        include: {
          subCity: true,
        },
      },
    },
  });

  await notifyCaseCreated(
    createdCase.caseNumber,
    createdCase.title,
    input.departmentId
  );

  return createdCase;
}

// ======================================================
// UPDATE CASE
// ======================================================

export async function updateCase(
  id: string,
  input: UpdateCaseInput,
  changedById: string
) {
  const existingCase =
    await prisma.case.findUnique({
      where: {
        id,
      },

      select: {
        status: true,

        caseNumber: true,

        citizen: {
          select: {
            userId: true,
          },
        },
      },
    });

  if (!existingCase) {
    throw new Error("CASE_NOT_FOUND");
  }

  const statusChanged =
    input.status !== undefined &&
    input.status !== existingCase.status;

  if (
    statusChanged &&
    input.status !== undefined &&
    !isValidStatusTransition(
      existingCase.status,
      input.status
    )
  ) {
    throw new Error(
      `INVALID_STATUS_TRANSITION:${existingCase.status}:${input.status}`
    );
  }

  const updatedCase =
    await prisma.$transaction(async (tx) => {
      const caseRecord =
        await tx.case.update({
          where: {
            id,
          },

          data: {
            ...(input.title !== undefined && {
              title: input.title,
            }),

            ...(input.description !== undefined && {
              description: input.description,
            }),

            ...(input.priority !== undefined && {
              priority: input.priority,
            }),

            ...(input.departmentId !== undefined && {
              departmentId: input.departmentId,
            }),

            ...(input.kebeleId !== undefined && {
              kebeleId: input.kebeleId,
            }),

            ...(input.latitude !== undefined && {
              latitude: input.latitude,
            }),

            ...(input.longitude !== undefined && {
              longitude: input.longitude,
            }),

            ...(input.address !== undefined && {
              address: input.address,
            }),

            ...(input.status !== undefined && {
              status: input.status,
            }),
          },

          include: {
            category: true,

            department: true,

            kebele: {
              include: {
                subCity: true,
              },
            },
          },
        });

      if (
        statusChanged &&
        input.status !== undefined
      ) {
        await tx.caseHistory.create({
          data: {
            caseId: id,

            status: input.status,

            note:
              `Case status changed from ` +
              `${existingCase.status} to ` +
              `${input.status}.`,

            changedById,
          },
        });
      }

      return caseRecord;
    });

  if (
    statusChanged &&
    input.status !== undefined
  ) {
    await createNotification({
      userId: existingCase.citizen.userId,

      type: NotificationType.STATUS_CHANGED,

      title: "Case Status Updated",

      message:
        `Your case ${existingCase.caseNumber} ` +
        `status changed from ${existingCase.status} ` +
        `to ${input.status}.`,
    });
  }

  return updatedCase;
}