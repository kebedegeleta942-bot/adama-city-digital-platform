import { prisma } from "../config/prisma";

export interface CreateCaseAttachmentInput {
  caseId: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  storagePath: string;
}

export async function listCaseAttachments(
  caseId: string
) {
  return prisma.caseAttachment.findMany({
    where: {
      caseId,
    },
    orderBy: {
      uploadedAt: "desc",
    },
  });
}

export async function getCaseAttachmentById(
  attachmentId: string
) {
  return prisma.caseAttachment.findUnique({
    where: {
      id: attachmentId,
    },
  });
}

export async function createCaseAttachment(
  input: CreateCaseAttachmentInput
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

  return prisma.caseAttachment.create({
    data: {
      caseId: input.caseId,
      fileName: input.fileName,
      originalName: input.originalName,
      mimeType: input.mimeType,
      fileSize: input.fileSize,
      storagePath: input.storagePath,
    },
  });
}

export async function deleteCaseAttachment(
  attachmentId: string
) {
  const attachment =
    await prisma.caseAttachment.findUnique({
      where: {
        id: attachmentId,
      },
    });

  if (!attachment) {
    throw new Error("ATTACHMENT_NOT_FOUND");
  }

  await prisma.caseAttachment.delete({
    where: {
      id: attachmentId,
    },
  });

  return attachment;
}