import { describe, expect, it } from 'vitest'
import { defer, isCancelledByHost, ToastCancelled } from '../src'

describe('defer', () => {
    it('resolves and tracks settled state', async () => {
        const d = defer<number>()

        expect(d.settled).toBe(false)

        d.resolve(42)

        expect(d.settled).toBe(true)
        await expect(d.promise).resolves.toBe(42)
    })

    it('rejects and tracks settled state', async () => {
        const d = defer()

        d.reject(new Error('nope'))

        expect(d.settled).toBe(true)
        await expect(d.promise).rejects.toThrow('nope')
    })

    it('ignores calls after the first settlement', async () => {
        const d = defer<string>()

        d.resolve('first')
        d.resolve('second')
        d.reject(new Error('late'))

        await expect(d.promise).resolves.toBe('first')
    })
})

describe('ToastCancelled', () => {
    it('is an Error with a recognisable name', () => {
        const e = new ToastCancelled()

        expect(e).toBeInstanceOf(Error)
        expect(e.name).toBe('ToastCancelled')
        expect(e.message).toBe('Toast cancelled by host')
    })

    it('is detected by isCancelledByHost', () => {
        expect(isCancelledByHost(new ToastCancelled())).toBe(true)
        expect(isCancelledByHost(new Error())).toBe(false)
        expect(isCancelledByHost(undefined)).toBe(false)
    })
})
