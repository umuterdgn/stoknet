import { validateBulkImport, type BulkImportPayload } from '@/schemas/inventoryValidation';
import prisma, { type PrismaTransactionClient } from '@/lib/prisma';

/**
 * Result type for bulk import operations.
 */
export interface BulkImportResult {
  success: boolean;
  processedCount?: number;
  error?: string;
  details?: z.ZodFormattedError<BulkImportPayload>;
}

// Re-export ZodFormattedError type for consumers
import { z } from 'zod';

export type { BulkImportPayload } from '@/schemas/inventoryValidation';

/**
 * Processes a bulk inventory import request.
 * Validates input using Zod schemas, then performs database operations.
 * Returns structured result without throwing exceptions.
 */
export async function processBulkImport(rawData: unknown): Promise<BulkImportResult> {
  // Validate input with Zod
  const validation = validateBulkImport(rawData);
  
  if (!validation.success) {
    return {
      success: false,
      error: validation.error,
      details: validation.details,
    };
  }
  
  const { tenantId, items } = validation.data;
  
  try {
    // Verify tenant exists and is active
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true, durum: true, plan: true },
    });
    
    if (!tenant) {
      return {
        success: false,
        error: 'Tenant bulunamadı',
        details: undefined,
      };
    }
    
    if (tenant.durum !== 'Aktif') {
      return {
        success: false,
        error: 'Tenant aktif değil',
        details: undefined,
      };
    }
    
    // Check plan limits (optional: could verify item count vs plan limits)
    // const planLimits = PLAN_PRESETS[tenant.plan];
    // if (items.length > planLimits.maxProducts) { ... }
    
    // Perform bulk insert in a transaction
    const result = await prisma.$transaction(async (tx: PrismaTransactionClient) => {
      // Create products
      const createdProducts = await tx.product.createMany({
        data: items.map((item) => ({
          tenantId,
          barcode: item.barcode,
          name: item.name,
          price: item.price,
          stock: item.stock,
        })),
        skipDuplicates: true, // Skip if barcode already exists for this tenant
      });
      
      // Create audit log entry
      await tx.auditLog.create({
        data: {
          tenantId,
          userId: 'system', // In real app, get from auth context
          action: 'bulk_import',
          details: `Toplu içe aktarma: ${createdProducts.count} ürün eklendi`,
        },
      });
      
      return createdProducts.count;
    });
    
    return {
      success: true,
      processedCount: result,
    };
  } catch (error) {
    // Log error for debugging (in production, use proper logger)
    console.error('Bulk import error:', error);
    
    // Return generic error to avoid leaking internal details
    return {
      success: false,
      error: 'İçe aktarma sırasında bir hata oluştu',
      details: undefined,
    };
  }
}

/**
 * Validates a single item without database operations.
 * Useful for client-side validation or preview.
 */
export function validateSingleItem(item: unknown):
  | { success: true; data: z.infer<typeof import('@/schemas/inventoryValidation').BulkItemSchema> }
  | { success: false; error: string; details: z.ZodFormattedError<z.infer<typeof import('@/schemas/inventoryValidation').BulkItemSchema>> } {
  const { BulkItemSchema } = require('@/schemas/inventoryValidation');
  const result = BulkItemSchema.safeParse(item);
  
  if (!result.success) {
    return {
      success: false,
      error: 'Geçersiz ürün verisi',
      details: result.error.format(),
    };
  }
  
  return { success: true, data: result.data };
}