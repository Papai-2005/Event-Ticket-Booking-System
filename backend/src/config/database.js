import { PrismaClient } from "@prisma/client";

const prisma =
  globalThis.prismaInstance || new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.prismaInstance = prisma;
}

export default prisma;
