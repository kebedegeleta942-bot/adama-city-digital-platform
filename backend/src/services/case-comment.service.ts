import { prisma } from "../config/prisma";

export interface CreateCaseCommentInput {
  caseId: string;
  userId: string;
  comment: string;
}

export interface UpdateCaseCommentInput {
  comment: string;
}

export async function listCaseComments(
  caseId: string
) {
  return prisma.caseComment.findMany({
    where: {
      caseId,
    },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });
}

export async function createCaseComment(
  input: CreateCaseCommentInput
) {
  const caseRecord = await prisma.case.findUnique({
    where: {
      id: input.caseId,
    },
    select: {
      id: true,
    },
  });

  if (!caseRecord) {
    throw new Error("CASE_NOT_FOUND");
  }

  const comment = await prisma.caseComment.create({
    data: {
      caseId: input.caseId,
      userId: input.userId,
      comment: input.comment,
    },
    include: {
      user: {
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

  return comment;
}

export async function getCaseCommentById(
  commentId: string
) {
  return prisma.caseComment.findUnique({
    where: {
      id: commentId,
    },
    include: {
      user: {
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
}

export async function updateCaseComment(
  commentId: string,
  userId: string,
  input: UpdateCaseCommentInput
) {
  const existingComment =
    await prisma.caseComment.findUnique({
      where: {
        id: commentId,
      },
      select: {
        id: true,
        userId: true,
      },
    });

  if (!existingComment) {
    throw new Error("COMMENT_NOT_FOUND");
  }

  if (existingComment.userId !== userId) {
    throw new Error("COMMENT_FORBIDDEN");
  }

  return prisma.caseComment.update({
    where: {
      id: commentId,
    },
    data: {
      comment: input.comment,
    },
    include: {
      user: {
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
}

export async function deleteCaseComment(
  commentId: string,
  userId: string,
  isAdministrator: boolean
) {
  const existingComment =
    await prisma.caseComment.findUnique({
      where: {
        id: commentId,
      },
      select: {
        id: true,
        userId: true,
      },
    });

  if (!existingComment) {
    throw new Error("COMMENT_NOT_FOUND");
  }

  if (
    existingComment.userId !== userId &&
    !isAdministrator
  ) {
    throw new Error("COMMENT_FORBIDDEN");
  }

  return prisma.caseComment.delete({
    where: {
      id: commentId,
    },
  });
}