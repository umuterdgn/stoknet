type PrismaLogLevel = "query" | "error" | "warn";

interface ProductCreateManyInput {
  tenantId: string;
  barcode: string;
  name: string;
  price: number;
  stock: number;
}

interface ProductDelegate {
  createMany(args: {
    data: ProductCreateManyInput[];
    skipDuplicates?: boolean;
  }): Promise<{ count: number }>;
}

interface AuditLogDelegate {
  create(args: {
    data: {
      tenantId: string;
      userId: string;
      action: string;
      details: string;
    };
  }): Promise<unknown>;
}

export interface PrismaTransactionClient {
  product: ProductDelegate;
  auditLog: AuditLogDelegate;
}

interface PrismaClient extends PrismaTransactionClient {
  tenant: {
    findUnique(args: {
      where: { id: string };
      select: { id: true; durum: true; plan: true };
    }): Promise<{ id: string; durum: string; plan: string } | null>;
  };
  $transaction<T>(callback: (tx: PrismaTransactionClient) => Promise<T>): Promise<T>;
}

const { PrismaClient: PrismaClientConstructor } = require("@prisma/client") as {
  PrismaClient: new (options: { log: PrismaLogLevel[] }) => PrismaClient;
};

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

const prisma =
  globalForPrisma.prisma ??
  new PrismaClientConstructor({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export { prisma };
export default prisma;
