import type {
  DeviceCategory,
  DeviceConfiguration,
  NetworkInterfaceConfig,
} from '../../types/network'
import { createId } from '../../utils/id'

export function createDefaultConfiguration(
  hostname: string,
  portCount: number,
  category: DeviceCategory,
): DeviceConfiguration {
  const interfaceCount = Math.max(1, Math.min(portCount, 8))

  return {
    hostname,
    interfaces: Array.from({ length: interfaceCount }, (_, index) => ({
      name:
        category === 'endpoint'
          ? 'Ethernet0'
          : `GigabitEthernet0/${index}`,
      ipAddress: '',
      subnetMask: '',
      enabled: false,
      mode: 'access',
      vlanId: 1,
    })),
    vlans:
      category === 'switch'
        ? [{ id: createId('vlan'), vlanId: 1, name: 'Default' }]
        : [],
    dhcpPools: [],
    staticRoutes: [],
  }
}

export function createInterface(
  name: string,
): NetworkInterfaceConfig {
  return {
    name,
    ipAddress: '',
    subnetMask: '',
    enabled: false,
    mode: 'access',
    vlanId: 1,
  }
}
