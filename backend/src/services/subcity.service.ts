import { prisma } from "../config/prisma";

export interface CreateSubCityInput {
  name: string;
  code?: string;
  description?: string;
}

export interface UpdateSubCityInput {
  name?: string;
  code?: string;
  description?: string;
  isActive?: boolean;
}

export async function listSubCities() {
  return prisma.subCity.findMany({
    orderBy: {
      name: "asc",
    },
    include: {
      _count: {
        select: {
          kebeles: true,
        },
      },
    },
  });
}

export async function getSubCityById(id: string) {
  return prisma.subCity.findUnique({
    where: {
      id,
    },
    include: {
      kebeles: {
        orderBy: {
          name: "asc",
        },
      },
      _count: {
        select: {
          kebeles: true,
        },
      },
    },
  });
}

export async function createSubCity(input: CreateSubCityInput) {
  return prisma.subCity.create({
    data: {
      name: input.name,
      ...(input.code !== undefined && {
        code: input.code,
      }),
      ...(input.description !== undefined && {
        description: input.description,
      }),
    },
  });
}

export async function updateSubCity(
  id: string,
  input: UpdateSubCityInput
) {
  return prisma.subCity.update({
    where: {
      id,
    },
    data: {
      ...(input.name !== undefined && {
        name: input.name,
      }),
      ...(input.code !== undefined && {
        code: input.code,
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

export async function deleteSubCity(id: string) {
  return prisma.subCity.delete({
    where: {
      id,
    },
  });
}