import { test, expect, vi } from 'vitest'
import { ConsoleLogger } from './console.js'
import { DualLogger } from './dual.js'

test('ConsoleLogger log, warn, error, info methods', () => {
  const spyLog = vi.spyOn(console, 'log').mockImplementation(() => {})
  const spyWarn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const spyError = vi.spyOn(console, 'error').mockImplementation(() => {})
  const spyInfo = vi.spyOn(console, 'info').mockImplementation(() => {})

  try {
    const logger = new ConsoleLogger()
    logger.with('env', 'test')

    logger.log('hello world')
    logger.warn('warning message')
    logger.error('error message')
    logger.info('info message')

    expect(spyLog).toHaveBeenCalledWith('hello world', { env: 'test' })
    expect(spyWarn).toHaveBeenCalledWith('warning message', { env: 'test' })
    expect(spyError).toHaveBeenCalledWith('error message', { env: 'test' })
    expect(spyInfo).toHaveBeenCalledWith('info message', { env: 'test' })
  } finally {
    vi.restoreAllMocks()
  }
})

test('ConsoleLogger handles Error instances', () => {
  const spyError = vi.spyOn(console, 'error').mockImplementation(() => {})

  try {
    const err = new Error('something went wrong')
    const logger = new ConsoleLogger({ data: { service: 'api' } })
    logger.error('failed', err)

    expect(spyError).toHaveBeenCalledTimes(1)
    const [msg1, msg2, data] = spyError.mock.calls[0]
    expect(msg1).toBe('failed')
    expect(msg2).toBe(err)
    expect(data.service).toBe('api')
    expect(data.stack).toContain('Error: something went wrong')
  } finally {
    vi.restoreAllMocks()
  }
})

test('DualLogger forwards log, warn, error, info, and flush', async () => {
  const callsA = []
  const callsB = []

  const mockLoggerA = {
    log: (...args) => callsA.push(['log', args]),
    warn: (...args) => callsA.push(['warn', args]),
    error: (...args) => callsA.push(['error', args]),
    info: (...args) => callsA.push(['info', args]),
    flush: async () => callsA.push(['flush', []])
  }

  // Logger B only has log method (testing fallback)
  const mockLoggerB = {
    log: (...args) => callsB.push(['log', args]),
    flush: async () => callsB.push(['flush', []])
  }

  const dual = new DualLogger([mockLoggerA, mockLoggerB])

  dual.log('log-test')
  dual.warn('warn-test')
  dual.error('error-test')
  dual.info('info-test')
  await dual.flush()

  expect(callsA).toEqual([
    ['log', ['log-test']],
    ['warn', ['warn-test']],
    ['error', ['error-test']],
    ['info', ['info-test']],
    ['flush', []]
  ])

  expect(callsB).toEqual([
    ['log', ['log-test']],
    ['log', ['warn-test']],
    ['log', ['error-test']],
    ['log', ['info-test']],
    ['flush', []]
  ])
})
