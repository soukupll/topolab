import type {
  DeviceConfiguration,
  DeviceConfigurationCapabilities,
} from '../../types/network'

interface IPv4SubnetInput {
  ipAddress: string
  subnetMask: string
}

type ConfigurationErrors = Record<string, string>

function parseIPv4(value: string): number | null {
  const octets = value.trim().split('.')

  if (octets.length !== 4) return null

  let address = 0

  for (const octet of octets) {
    if (!/^(0|[1-9]\d{0,2})$/.test(octet)) return null

    const number = Number(octet)
    if (number > 255) return null

    address = address * 256 + number
  }

  return address
}

export function isValidIPv4(value: string): boolean {
  return parseIPv4(value) !== null
}

export function isValidSubnetMask(value: string): boolean {
  const mask = parseIPv4(value)
  if (mask === null) return false

  const invertedMask = (~mask) >>> 0
  return ((invertedMask & (invertedMask + 1)) >>> 0) === 0
}

export function hasOverlappingSubnets(
  subnets: readonly IPv4SubnetInput[],
): boolean {
  const ranges = subnets.map(({ ipAddress, subnetMask }, index) => {
    const address = parseIPv4(ipAddress)
    const mask = parseIPv4(subnetMask)

    if (address === null || mask === null || !isValidSubnetMask(subnetMask)) {
      throw new RangeError(`Neplatná IPv4 podsíť na pozici ${index + 1}.`)
    }

    const network = (address & mask) >>> 0
    const broadcast = (network | (~mask)) >>> 0

    return { start: network, end: broadcast }
  })

  ranges.sort((left, right) => left.start - right.start)

  let furthestEnd = -1
  for (const range of ranges) {
    if (range.start <= furthestEnd) return true
    furthestEnd = Math.max(furthestEnd, range.end)
  }

  return false
}

export function validateNodeConfiguration(
  configuration: DeviceConfiguration,
  capabilities: DeviceConfigurationCapabilities,
): ConfigurationErrors {
  const errors: ConfigurationErrors = {}
  const hostname = configuration.hostname.trim()

  if (!hostname) {
    errors.hostname = 'Název zařízení je povinný.'
  } else if (
    hostname.length > 32 ||
    !/^[a-zA-Z0-9][a-zA-Z0-9-]*$/.test(hostname)
  ) {
    errors.hostname =
      'Použijte maximálně 32 znaků: písmena, číslice a pomlčku.'
  }

  configuration.interfaces.forEach((networkInterface, index) => {
    const prefix = `interfaces.${index}`
    const hasAddress = networkInterface.ipAddress.trim().length > 0
    const hasMask = networkInterface.subnetMask.trim().length > 0

    if (!hasAddress && !hasMask) return

    if (!isValidIPv4(networkInterface.ipAddress)) {
      errors[`${prefix}.ipAddress`] = 'Zadejte platnou IPv4 adresu.'
    }

    if (!isValidSubnetMask(networkInterface.subnetMask)) {
      errors[`${prefix}.subnetMask`] = 'Maska podsítě není platná.'
    }

    if (
      !Number.isInteger(networkInterface.vlanId) ||
      networkInterface.vlanId < 1 ||
      networkInterface.vlanId > 4094
    ) {
      errors[`${prefix}.vlanId`] = 'VLAN ID musí být v rozsahu 1–4094.'
    }
  })

  const configuredSubnets = configuration.interfaces
    .filter(
      (networkInterface) =>
        isValidIPv4(networkInterface.ipAddress) &&
        isValidSubnetMask(networkInterface.subnetMask),
    )
    .map(({ ipAddress, subnetMask }) => ({ ipAddress, subnetMask }))

  if (
    configuredSubnets.length > 1 &&
    hasOverlappingSubnets(configuredSubnets)
  ) {
    errors.interfaces = 'Adresní rozsahy rozhraní se překrývají.'
  }

  configuration.vlans.forEach((vlan, index) => {
    if (
      !Number.isInteger(vlan.vlanId) ||
      vlan.vlanId < 1 ||
      vlan.vlanId > 4094
    ) {
      errors[`vlans.${index}.vlanId`] = 'VLAN ID musí být v rozsahu 1–4094.'
    }

    if (!vlan.name.trim()) {
      errors[`vlans.${index}.name`] = 'Zadejte název VLAN.'
    }
  })

  if (!capabilities.dhcpPools && configuration.dhcpPools.length > 0) {
    errors.dhcpPools = 'Toto zařízení nepodporuje konfiguraci DHCP poolů.'
  } else if (capabilities.dhcpPools) {
    configuration.dhcpPools.forEach((pool, index) => {
      const prefix = `dhcpPools.${index}`

      if (!pool.name.trim()) errors[`${prefix}.name`] = 'Zadejte název poolu.'
      if (!isValidIPv4(pool.network)) {
        errors[`${prefix}.network`] = 'Zadejte platnou IPv4 síť.'
      }
      if (!isValidSubnetMask(pool.subnetMask)) {
        errors[`${prefix}.subnetMask`] = 'Maska podsítě není platná.'
      }
      if (!isValidIPv4(pool.defaultGateway)) {
        errors[`${prefix}.defaultGateway`] = 'Zadejte platnou bránu.'
      }
      if (!isValidIPv4(pool.startAddress)) {
        errors[`${prefix}.startAddress`] = 'Zadejte platnou počáteční adresu.'
      }
      if (!isValidIPv4(pool.endAddress)) {
        errors[`${prefix}.endAddress`] = 'Zadejte platnou koncovou adresu.'
      }

      const start = parseIPv4(pool.startAddress)
      const end = parseIPv4(pool.endAddress)
      if (start !== null && end !== null && start > end) {
        errors[`${prefix}.endAddress`] =
          'Koncová adresa musí být za počáteční adresou.'
      }
    })
  }

  configuration.staticRoutes.forEach((route, index) => {
    const prefix = `staticRoutes.${index}`

    if (!isValidIPv4(route.destination)) {
      errors[`${prefix}.destination`] = 'Zadejte platnou cílovou síť.'
    }
    if (!isValidSubnetMask(route.subnetMask)) {
      errors[`${prefix}.subnetMask`] = 'Maska podsítě není platná.'
    }
    if (!isValidIPv4(route.nextHop)) {
      errors[`${prefix}.nextHop`] = 'Zadejte platnou adresu dalšího skoku.'
    }
  })

  return errors
}
