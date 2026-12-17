import { z } from 'zod';

/**
 * Schema for a single inventory item in bulk import.
 * Validates barcode, name, price, and stock fields.
 */
export const BulkItemSchema = z.object({
  barcode: z.string().min(1, 'Barkod zorunludur').max(50, 'Barkod en fazla 50 karakter olabilir'),
  name: z.string().min(1, 'Ürün adı zorunludur').max(255, 'Ürün adı en fazla 255 karakter olabilir'),
  price: z.number().positive('Fiyat sıfırdan büyük olmalıdır'),
  stock: z.number().int().nonnegative('Stok negatif olamaz'),
});

/**
 * Schema for the complete bulk import payload.
 * Validates tenantId as UUID and items as non-empty array.
 */
export const BulkImportPayloadSchema = z.object({
  tenantId: z.string().uuid('Geçersiz tenant ID formatı'),
  items: z.array(BulkItemSchema).min(1, 'En az bir ürün eklenmelidir'),
});

/**
 * Type inference for a single bulk item.
 */
export type BulkItem = z.infer<typeof BulkItemSchema>;

/**
 * Type inference for the bulk import payload.
 */
export type BulkImportPayload = z.infer<typeof BulkImportPayloadSchema>;

/**
 * Validates and parses raw input data for bulk import.
 * Returns structured result with success flag and parsed data or formatted errors.
 */
export function validateBulkImport(rawData: unknown):
  | { success: true; data: BulkImportPayload }
  | { success: false; error: string; details: z.ZodFormattedError<BulkImportPayload> } {
  const validationResult = BulkImportPayloadSchema.safeParse(rawData);
  
  if (!validationResult.success) {
    return {
      success: false,
      error: 'Geçersiz veri biçimi',
      details: validationResult.error.format(),
    };
  }
  
  return {
    success: true,
    data: validationResult.data,
  };
}