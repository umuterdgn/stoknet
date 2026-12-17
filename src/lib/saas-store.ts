import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Retrieves tenant licensing information.
 * @param tenantId - The unique identifier of the tenant.
 * @returns An object containing `isLicensed` (boolean) and `modules` (string[]).
 */
export async function getTenantLicense(tenantId: string) {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: {
      isLicensed: true,
      modules: true,
    },
  });

  if (!tenant) {
    return { isLicensed: false, modules: [] };
  }

  return { isLicensed: tenant.isLicensed, modules: tenant.modules };
}

/**
 * Ensures the tenant has the required license and module access.
 * @param tenantId - The tenant identifier.
 * @param requiredModule - Optional module name that must be present.
 * @throws If the tenant is not licensed or lacks the required module.
 */
export async function assertTenantHasAccess(tenantId: string, requiredModule?: string) {
  const { isLicensed, modules } = await getTenantLicense(tenantId);

  if (!isLicensed) {
    throw new Error('Tenant is not licensed');
  }

  if (requiredModule && !modules.includes(requiredModule)) {
    throw new Error(`Tenant does not have access to module "${requiredModule}"`);
  }
}