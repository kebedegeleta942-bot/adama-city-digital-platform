import { prisma } from "../config/prisma";

export interface CreateServiceCategoryInput {
  name: string;
  description?: string;
}

export interface UpdateServiceCategoryInput {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export async function listServiceCategories() {
  return prisma.serviceCategory.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      name: "asc",
    },
    include: {
      _count: {
        select: {
          cases: true,
        },
      },
    },
  });
}

export async function getServiceCategoryById(id: string) {
  return prisma.serviceCategory.findUnique({
    where: {
      id,
    },
    include: {
      _count: {
        select: {
          cases: true,
        },
      },
    },
  });
}

export async function createServiceCategory(
  input: CreateServiceCategoryInput
) {
  return prisma.serviceCategory.create({
    data: {
      name: input.name,
      ...(input.description !== undefined && {
        description: input.description,
      }),
    },
  });
}

export async function updateServiceCategory(
  id: string,
  input: UpdateServiceCategoryInput
) {
  return prisma.serviceCategory.update({
    where: {
      id,
    },
    data: {
      ...(input.name !== undefined && {
        name: input.name,
      }),
      ...(input.description !== undefined && {
        description: input.description,
      }),
      ...(input.isActive !== undefined && {
        isActive: input.isActive,
      }),
    },
  });
}