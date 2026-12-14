import type { CatalogDevice, DeviceCategory } from '../types/network'

function isDeviceCategory(value: unknown): value is DeviceCategory {
  return (
    value === 'router' ||
    value === 'switch' ||
    value === 'server' ||
    value === 'endpoint' ||
    value === 'wireless' ||
    value === 'security'
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isCatalogDevice(value: unknown): value is CatalogDevice {
  if (!isRecord(value)) return false

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.model === 'string' &&
    isDeviceCategory(value.category) &&
    value.icon === value.category &&
    typeof value.portCount === 'number' &&
    Number.isInteger(value.portCount) &&
    value.portCount > 0 &&
    typeof value.throughput === 'string' &&
    typeof value.description === 'string' &&
    Array.isArray(value.capabilities) &&
    value.capabilities.every((capability) => typeof capability === 'string') &&
    isRecord(value.configurationCapabilities) &&
    typeof value.configurationCapabilities.dhcpPools === 'boolean'
  )
}

export async function fetchDeviceCatalog(
  signal?: AbortSignal,
): Promise<CatalogDevice[]> {
  const response = await fetch('/data/devices.json', { signal })

  if (!response.ok) {
    throw new Error(
      `Katalog zařízení se nepodařilo načíst (HTTP ${response.status}).`,
    )
  }

  const payload: unknown = await response.json()

  if (!Array.isArray(payload) || !payload.every(isCatalogDevice)) {
    throw new Error('Katalog zařízení má neočekávaný formát.')
  }

  return payload
}
