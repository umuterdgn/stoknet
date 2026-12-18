declare module "@prisma/client" {
  export interface PrismaCreateManyResult {
    count: number;
  }

  export interface PrismaDelegate<TArgs, TResult> {
    (args: TArgs): Promise<TResult>;
    createMany(args: {
      data: Array<Record<string, unknown>> | Record<string, unknown>;
      skipDuplicates?: boolean;
    }): Promise<PrismaCreateManyResult>;
    create(args: { data: Record<string, unknown> }): Promise<unknown>;
    findUnique(args: unknown): Promise<TResult | null>;
  }

  export interface PrismaTransactionClient {
    product: {
      createMany(args: {
        data: Array<Record<string, unknown>> | Record<string, unknown>;
        skipDuplicates?: boolean;
      }): Promise<PrismaCreateManyResult>;
    };
    auditLog: {
      create(args: { data: Record<string, unknown> }): Promise<unknown>;
    };
  }

  export interface PrismaClientOptions {
    log?: Array<"query" | "info" | "warn" | "error">;
  }

  export class PrismaClient {
    constructor(options?: PrismaClientOptions);
    tenant: {
      findUnique(args: {
        where: { id: string };
        select?: Record<string, boolean>;
      }): Promise<{
        id: string;
        durum: string;
        plan: string;
      } | null>;
    };
    product: {
      createMany(args: {
        data: Array<Record<string, unknown>> | Record<string, unknown>;
        skipDuplicates?: boolean;
      }): Promise<PrismaCreateManyResult>;
    };
    auditLog: {
      create(args: { data: Record<string, unknown> }): Promise<unknown>;
    };
    $transaction<T>(callback: (tx: PrismaTransactionClient) => Promise<T>): Promise<T>;
  }
}
