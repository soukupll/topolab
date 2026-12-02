import { createDefaultConfiguration } from './configurationFactory'
import {
  hasOverlappingSubnets,
  isValidIPv4,
  isValidSubnetMask,
  validateNodeConfiguration,
} from './networkValidation'

describe('IPv4 validation', () => {
  it('accepts valid IPv4 addresses and rejects malformed octets', () => {
    expect(isValidIPv4('192.168.1.25')).toBe(true)
    expect(isValidIPv4('255.255.255.255')).toBe(true)
    expect(isValidIPv4('192.168.1.256')).toBe(false)
    expect(isValidIPv4('192.168.01.1')).toBe(false)
    expect(isValidIPv4('192.168.1')).toBe(false)
  })

  it('accepts only contiguous subnet masks', () => {
    expect(isValidSubnetMask('255.255.255.0')).toBe(true)
    expect(isValidSubnetMask('255.255.240.0')).toBe(true)
    expect(isValidSubnetMask('255.0.255.0')).toBe(false)
  })
})

describe('subnet overlap detection', () => {
  it('detects overlapping ranges even when the network addresses differ', () => {
    expect(
      hasOverlappingSubnets([
        { ipAddress: '192.168.1.10', subnetMask: '255.255.255.0' },
        { ipAddress: '192.168.1.130', subnetMask: '255.255.255.128' },
      ]),
    ).toBe(true)
  })

  it('accepts separate subnets and reports invalid input explicitly', () => {
    expect(
      hasOverlappingSubnets([
        { ipAddress: '192.168.1.1', subnetMask: '255.255.255.0' },
        { ipAddress: '192.168.2.1', subnetMask: '255.255.255.0' },
      ]),
    ).toBe(false)

    expect(() =>
      hasOverlappingSubnets([
        { ipAddress: '192.168.1.1', subnetMask: '255.0.255.0' },
      ]),
    ).toThrow(RangeError)
  })
})

describe('node configuration validation', () => {
  it('flags duplicate address ranges on device interfaces', () => {
    const configuration = createDefaultConfiguration('RTR-EDGE', 2, 'router')
    configuration.interfaces[0] = {
      ...configuration.interfaces[0],
      ipAddress: '10.0.0.1',
      subnetMask: '255.255.255.0',
      enabled: true,
    }
    configuration.interfaces[1] = {
      ...configuration.interfaces[1],
      ipAddress: '10.0.0.2',
      subnetMask: '255.255.255.0',
      enabled: true,
    }

    expect(validateNodeConfiguration(configuration).interfaces).toBe(
      'Adresní rozsahy rozhraní se překrývají.',
    )
  })

  it('accepts a complete configuration without overlapping interfaces', () => {
    const configuration = createDefaultConfiguration('RTR-EDGE', 2, 'router')
    configuration.interfaces[0] = {
      ...configuration.interfaces[0],
      ipAddress: '10.0.0.1',
      subnetMask: '255.255.255.0',
      enabled: true,
    }
    configuration.interfaces[1] = {
      ...configuration.interfaces[1],
      ipAddress: '10.0.1.1',
      subnetMask: '255.255.255.0',
      enabled: true,
    }

    expect(validateNodeConfiguration(configuration)).toEqual({})
  })
})
