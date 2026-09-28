import { prisma } from "../config/prisma";

export interface CreateKebeleInput {
  name: string;
  code?: string;
  subCityId?: string;
}

export interface UpdateKebeleInput {
  name?: string;
  code?: string;
  subCityId?: string | null;
  isActive?: boolean;
}

export async function listKebeles() {
  return prisma.kebele.findMany({
    orderBy: {
      name: "asc",
    },
    include: {
      subCity: true,
      _count: {
        select: {
          citizens: true,
          cases: true,
        },
      },
    },
  });
}

export async function listKebelesBySubCity(subCityId: string) {
  return prisma.kebele.findMany({
    where: {
      subCityId,
    },
    orderBy: {
      name: "asc",
    },
    include: {
      subCity: true,
      _count: {
        select: {
          citizens: true,
          cases: true,
        },
      },
    },
  });
}

export async function getKebeleById(id: string) {
  return prisma.kebele.findUnique({
    where: {
      id,
    },
    include: {
      subCity: true,
      _count: {
        select: {
          citizens: true,
          cases: true,
        },
      },
    },
  });
}

export async function createKebele(input: CreateKebeleInput) {
  return prisma.kebele.create({
    data: {
      name: input.name,
      ...(input.code !== undefined && {
        code: input.code,
      }),
      ...(input.subCityId !== undefined && {
        subCityId: input.subCityId,
      }),
    },
    include: {
      subCity: true,
    },
  });
}

export async function updateKebele(
  id: string,
  input: UpdateKebeleInput
) {
  return prisma.kebele.update({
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
      ...(input.subCityId !== undefined && {
        subCityId: input.subCityId,
      }),
      ...(input.isActive !== undefined && {
        isActive: input.isActive,
      }),
    },
    include: {
      subCity: true,
    },
  });
}

export async function deleteKebele(id: string) {
  return prisma.kebele.delete({
    where: {
      id,
    },
  });
}