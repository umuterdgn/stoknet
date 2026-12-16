// In‑memory tenant license store (for demonstration)
const tenantLicenses: Record<number, boolean> = {
  1: true,   // active
  2: false,  // inactive
  // extend as needed
};

export async function isTenantActive(tenantId: number): Promise<boolean> {
  return !!tenantLicenses[tenantId];
}