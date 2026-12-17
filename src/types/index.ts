/**
 * Central type definitions for StokNet multi-tenant SaaS application.
 * Provides shared types for tenant management, inventory, and environment configuration.
 */

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain?: string | null;
  logoUrl?: string | null;
  settings: TenantSettings;
  subscription: TenantSubscription;
  createdAt: Date;
  updatedAt: Date;
}

export interface TenantSettings {
  currency: string;
  timezone: string;
  language: string;
  lowStockThreshold: number;
  enableBarcodeScanning: boolean;
  enableQrCodeGeneration: boolean;
  taxRate: number;
}

export interface TenantSubscription {
  plan: 'free' | 'starter' | 'professional' | 'enterprise';
  status: 'active' | 'past_due' | 'canceled' | 'trialing';
  currentPeriodEnd: Date;
  features: string[];
}

export interface InventoryItem {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  description?: string | null;
  categoryId?: string | null;
  unit: string;
  costPrice: number;
  salePrice: number;
  taxRate: number;
  barcode?: string | null;
  qrCode?: string | null;
  imageUrl?: string | null;
  minStockLevel: number;
  maxStockLevel?: number | null;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  location?: string | null;
  isActive: boolean;
  isTrackable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryCategory {
  id: string;
  tenantId: string;
  name: string;
  description?: string | null;
  parentId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface StockMovement {
  id: string;
  tenantId: string;
  itemId: string;
  type: 'in' | 'out' | 'adjustment' | 'transfer' | 'return';
  quantity: number;
  unitCost?: number | null;
  referenceType?: 'purchase' | 'sale' | 'adjustment' | 'transfer' | 'return' | null;
  referenceId?: string | null;
  notes?: string | null;
  createdBy: string;
  createdAt: Date;
}

export interface EnvConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  DATABASE_URL: string;
  NEXTAUTH_SECRET: string;
  NEXTAUTH_URL: string;
  SSO_SECRET_KEY: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  GOOGLE_SHEETS_CREDENTIALS: string;
  GOOGLE_SHEETS_SPREADSHEET_ID: string;
  VERCEL_URL?: string;
  NEXT_PUBLIC_APP_URL: string;
}

export type UserRole = 'super_admin' | 'tenant_admin' | 'manager' | 'staff' | 'viewer';

export interface User {
  id: string;
  tenantId: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string | null;
  isActive: boolean;
  lastLoginAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta?: {
    timestamp: string;
    requestId: string;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
