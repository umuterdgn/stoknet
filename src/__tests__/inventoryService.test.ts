import { processBulkImport, validateSingleItem } from '@/services/inventoryService';
import { validateBulkImport, BulkItemSchema, BulkImportPayloadSchema } from '@/schemas/inventoryValidation';
import { z } from 'zod';

// Mock Prisma client
jest.mock('@/lib/prisma', () => ({
  tenant: {
    findUnique: jest.fn(),
  },
  product: {
    createMany: jest.fn(),
  },
  auditLog: {
    create: jest.fn(),
  },
  $transaction: jest.fn((callback) => callback({
    product: {
      createMany: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  })),
}));

import prisma from '@/lib/prisma';

const mockPrisma = prisma as unknown as {
  tenant: { findUnique: jest.Mock };
  $transaction: jest.Mock;
};

const validTenantId = '550e8400-e29b-41d4-a716-446655440000';
const validItem = {
  barcode: '8690001234567',
  name: 'Test Ürün',
  price: 100.5,
  stock: 10,
};

const validPayload = {
  tenantId: validTenantId,
  items: [validItem],
};

describe('inventoryValidation schemas', () => {
  describe('BulkItemSchema', () => {
    it('should validate a correct item', () => {
      const result = BulkItemSchema.safeParse(validItem);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validItem);
      }
    });

    it('should reject missing barcode', () => {
      const result = BulkItemSchema.safeParse({ ...validItem, barcode: '' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.format().barcode?._errors).toContain('Barkod zorunludur');
      }
    });

    it('should reject barcode longer than 50 chars', () => {
      const result = BulkItemSchema.safeParse({ ...validItem, barcode: 'a'.repeat(51) });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.format().barcode?._errors).toContain('Barkod en fazla 50 karakter olabilir');
      }
    });

    it('should reject missing name', () => {
      const result = BulkItemSchema.safeParse({ ...validItem, name: '' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.format().name?._errors).toContain('Ürün adı zorunludur');
      }
    });

    it('should reject negative price', () => {
      const result = BulkItemSchema.safeParse({ ...validItem, price: -10 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.format().price?._errors).toContain('Fiyat sıfırdan büyük olmalıdır');
      }
    });

    it('should reject zero price', () => {
      const result = BulkItemSchema.safeParse({ ...validItem, price: 0 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.format().price?._errors).toContain('Fiyat sıfırdan büyük olmalıdır');
      }
    });

    it('should reject negative stock', () => {
      const result = BulkItemSchema.safeParse({ ...validItem, stock: -5 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.format().stock?._errors).toContain('Stok negatif olamaz');
      }
    });

    it('should reject non-integer stock', () => {
      const result = BulkItemSchema.safeParse({ ...validItem, stock: 10.5 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.format().stock?._errors).toContain('Stok negatif olamaz');
      }
    });

    it('should accept zero stock', () => {
      const result = BulkItemSchema.safeParse({ ...validItem, stock: 0 });
      expect(result.success).toBe(true);
    });

    it('should reject string price (type coercion)', () => {
      const result = BulkItemSchema.safeParse({ ...validItem, price: '100' as unknown });
      expect(result.success).toBe(false);
    });
  });

  describe('BulkImportPayloadSchema', () => {
    it('should validate correct payload', () => {
      const result = BulkImportPayloadSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it('should reject invalid UUID tenantId', () => {
      const result = BulkImportPayloadSchema.safeParse({ ...validPayload, tenantId: 'invalid-uuid' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.format().tenantId?._errors).toContain('Geçersiz tenant ID formatı');
      }
    });

    it('should reject empty items array', () => {
      const result = BulkImportPayloadSchema.safeParse({ ...validPayload, items: [] });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.format().items?._errors).toContain('En az bir ürün eklenmelidir');
      }
    });

    it('should reject missing tenantId', () => {
      const result = BulkImportPayloadSchema.safeParse({ items: [validItem] });
      expect(result.success).toBe(false);
    });

    it('should reject missing items', () => {
      const result = BulkImportPayloadSchema.safeParse({ tenantId: validTenantId });
      expect(result.success).toBe(false);
    });
  });

  describe('validateBulkImport helper', () => {
    it('should return success with parsed data for valid input', () => {
      const result = validateBulkImport(validPayload);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validPayload);
      }
    });

    it('should return formatted error for invalid input', () => {
      const result = validateBulkImport({ tenantId: 'invalid', items: [] });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('Geçersiz veri biçimi');
        expect(result.details).toBeDefined();
        expect(result.details?.tenantId?._errors).toContain('Geçersiz tenant ID formatı');
        expect(result.details?.items?._errors).toContain('En az bir ürün eklenmelidir');
      }
    });
  });
});

describe('inventoryService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('processBulkImport', () => {
    it('should return validation error for invalid payload', async () => {
      const result = await processBulkImport({ tenantId: 'invalid', items: [] });
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Geçersiz veri biçimi');
      expect(result.details).toBeDefined();
      expect(mockPrisma.tenant.findUnique).not.toHaveBeenCalled();
    });

    it('should return error when tenant not found', async () => {
      mockPrisma.tenant.findUnique.mockResolvedValue(null);
      
      const result = await processBulkImport(validPayload);
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Tenant bulunamadı');
      expect(mockPrisma.tenant.findUnique).toHaveBeenCalledWith({
        where: { id: validTenantId },
        select: { id: true, durum: true, plan: true },
      });
    });

    it('should return error when tenant not active', async () => {
      mockPrisma.tenant.findUnique.mockResolvedValue({
        id: validTenantId,
        durum: 'Pasif',
        plan: 'Başlangıç',
      });
      
      const result = await processBulkImport(validPayload);
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Tenant aktif değil');
    });

    it('should process import successfully for active tenant', async () => {
      mockPrisma.tenant.findUnique.mockResolvedValue({
        id: validTenantId,
        durum: 'Aktif',
        plan: 'Profesyonel',
      });
      
      const mockTx = {
        product: {
          createMany: jest.fn().mockResolvedValue({ count: 1 }),
        },
        auditLog: {
          create: jest.fn().mockResolvedValue({}),
        },
      };
      mockPrisma.$transaction.mockImplementation(async (callback: (tx: unknown) => Promise<unknown>) => callback(mockTx));
      
      const result = await processBulkImport(validPayload);
      
      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(1);
      expect(mockTx.product.createMany).toHaveBeenCalledWith({
        data: [
          {
            tenantId: validTenantId,
            barcode: validItem.barcode,
            name: validItem.name,
            price: validItem.price,
            stock: validItem.stock,
          },
        ],
        skipDuplicates: true,
      });
      expect(mockTx.auditLog.create).toHaveBeenCalledWith({
        data: {
          tenantId: validTenantId,
          userId: 'system',
          action: 'bulk_import',
          details: 'Toplu içe aktarma: 1 ürün eklendi',
        },
      });
    });

    it('should handle multiple items in single import', async () => {
      const multiItemPayload = {
        tenantId: validTenantId,
        items: [
          validItem,
          { ...validItem, barcode: '8690001234568', name: 'Test Ürün 2' },
          { ...validItem, barcode: '8690001234569', name: 'Test Ürün 3' },
        ],
      };
      
      mockPrisma.tenant.findUnique.mockResolvedValue({
        id: validTenantId,
        durum: 'Aktif',
        plan: 'Profesyonel',
      });
      
      const mockTx = {
        product: {
          createMany: jest.fn().mockResolvedValue({ count: 3 }),
        },
        auditLog: {
          create: jest.fn().mockResolvedValue({}),
        },
      };
      mockPrisma.$transaction.mockImplementation(async (callback: (tx: unknown) => Promise<unknown>) => callback(mockTx));
      
      const result = await processBulkImport(multiItemPayload);
      
      expect(result.success).toBe(true);
      expect(result.processedCount).toBe(3);
    });

    it('should return generic error on database exception', async () => {
      mockPrisma.tenant.findUnique.mockResolvedValue({
        id: validTenantId,
        durum: 'Aktif',
        plan: 'Profesyonel',
      });
      mockPrisma.$transaction.mockRejectedValue(new Error('Database connection failed'));
      
      const result = await processBulkImport(validPayload);
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('İçe aktarma sırasında bir hata oluştu');
      expect(result.details).toBeUndefined();
    });
  });

  describe('validateSingleItem', () => {
    it('should validate correct item', () => {
      const result = validateSingleItem(validItem);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validItem);
      }
    });

    it('should return formatted error for invalid item', () => {
      const result = validateSingleItem({ ...validItem, price: -5 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('Geçersiz ürün verisi');
        expect(result.details?.price?._errors).toContain('Fiyat sıfırdan büyük olmalıdır');
      }
    });
  });
});