import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { isCancelledByHost, toaster, ToastCancelled, useDisposeEffect } from '../src'

afterEach(() => {
    cleanup()
})

/**
 * A well-behaved toast: opts into disposal and finishes immediately.
 */
function Confirm({
    resolve,
    reject,
    label = 'Sure?',
}: {
    resolve: (value: boolean) => void
    reject: (reason?: unknown) => void
    label?: string
}) {
    useDisposeEffect()

    return (
        <div data-testid="confirm">
            <p>{label}</p>
            <button onClick={() => resolve(true)}>Yes</button>
            <button onClick={() => resolve(false)}>No</button>
            <button onClick={() => reject(new Error('boom'))}>Fail</button>
        </div>
    )
}

async function flush() {
    // Let pending promise chains and React effects settle.
    await act(async () => {
        await new Promise((r) => setTimeout(r, 0))
    })
}

describe('toaster', () => {
    it('renders popped toast into a portal and resolves with the value', async () => {
        const t = toaster()
        const confirm = t.create(Confirm)

        render(<t.Container className="stack" />)

        let promise!: Promise<boolean>
        act(() => {
            promise = confirm.pop({ label: 'Delete it?' })
        })

        expect(screen.getByText('Delete it?')).toBeTruthy()

        const host = document.querySelector('.hi_from_toasterhea')
        expect(host).not.toBeNull()
        expect(host!.querySelector('.stack [data-testid="confirm"]')).not.toBeNull()

        fireEvent.click(screen.getByText('Yes'))

        await expect(promise).resolves.toBe(true)

        await flush()

        expect(screen.queryByTestId('confirm')).toBeNull()
    })

    it('propagates reject from the component', async () => {
        const t = toaster()
        const confirm = t.create(Confirm)

        render(<t.Container />)

        let promise!: Promise<boolean>
        act(() => {
            promise = confirm.pop()
        })

        fireEvent.click(screen.getByText('Fail'))

        await expect(promise).rejects.toThrow('boom')

        await flush()

        expect(screen.queryByTestId('confirm')).toBeNull()
    })

    it('discard() rejects with ToastCancelled and removes the toast', async () => {
        const t = toaster()
        const confirm = t.create(Confirm)

        render(<t.Container />)

        let promise!: Promise<boolean>
        act(() => {
            promise = confirm.pop()
        })

        act(() => {
            confirm.discard()
        })

        const err = await promise.catch((e) => e)

        expect(err).toBeInstanceOf(ToastCancelled)
        expect(isCancelledByHost(err)).toBe(true)

        await flush()

        expect(screen.queryByTestId('confirm')).toBeNull()
    })

    it('discard() without an active toast is a no-op', () => {
        const t = toaster()

        expect(() => t.create(Confirm).discard()).not.toThrow()
    })

    it('renders inline inside the container element', () => {
        const t = toaster()
        const confirm = t.create(Confirm)

        const { container } = render(<t.Container inline id="inline-host" />)

        act(() => {
            void confirm.pop()
        })

        expect(document.querySelector('.hi_from_toasterhea')).toBeNull()
        expect(container.querySelector('#inline-host [data-testid="confirm"]')).not.toBeNull()
    })

    it('removes the portal host on unmount', () => {
        const t = toaster()

        const { unmount } = render(<t.Container />)

        expect(document.querySelectorAll('.hi_from_toasterhea')).toHaveLength(1)

        unmount()

        expect(document.querySelectorAll('.hi_from_toasterhea')).toHaveLength(0)
    })

    it('shows toasts popped before the Container mounts', () => {
        const t = toaster()
        const confirm = t.create(Confirm)

        void confirm.pop({ label: 'Early bird' })

        render(<t.Container />)

        expect(screen.getByText('Early bird')).toBeTruthy()
    })

    it('re-popping an active toast updates it in place and settles both callers', async () => {
        const t = toaster()
        const confirm = t.create(Confirm)

        render(<t.Container />)

        let first!: Promise<boolean>
        let second!: Promise<boolean>

        act(() => {
            first = confirm.pop({ label: 'v1' })
        })

        act(() => {
            second = confirm.pop({ label: 'v2' })
        })

        expect(screen.getAllByTestId('confirm')).toHaveLength(1)
        expect(screen.getByText('v2')).toBeTruthy()

        fireEvent.click(screen.getByText('No'))

        await expect(first).resolves.toBe(false)
        await expect(second).resolves.toBe(false)
    })

    it('can pop again after settling', async () => {
        const t = toaster()
        const confirm = t.create(Confirm)

        render(<t.Container />)

        for (const answer of ['Yes', 'No'] as const) {
            let p!: Promise<boolean>
            act(() => {
                p = confirm.pop()
            })

            fireEvent.click(screen.getByText(answer))

            await expect(p).resolves.toBe(answer === 'Yes')

            await flush()

            expect(screen.queryByTestId('confirm')).toBeNull()
        }
    })

    it('hasActive() tracks active toasts, optionally per component', async () => {
        const t = toaster()

        function Other({ resolve }: { resolve: () => void }) {
            useDisposeEffect()

            return <button onClick={() => resolve()}>Other</button>
        }

        const confirm = t.create(Confirm)

        render(<t.Container />)

        expect(t.hasActive()).toBe(false)

        let p!: Promise<boolean>
        act(() => {
            p = confirm.pop()
        })

        expect(t.hasActive()).toBe(true)
        expect(t.hasActive(Confirm)).toBe(true)
        expect(t.hasActive(Other)).toBe(false)

        fireEvent.click(screen.getByText('Yes'))
        await p

        expect(t.hasActive()).toBe(false)
    })

    it('emits update events and supports off()', async () => {
        const t = toaster()
        const listener = vi.fn()

        t.on('update', listener)

        void t.create(Confirm).pop()

        expect(listener).toHaveBeenCalled()

        listener.mockClear()
        t.off('update', listener)

        void t.create(Confirm).pop()

        expect(listener).not.toHaveBeenCalled()
    })

    it('keeps toaster instances isolated', () => {
        const a = toaster()
        const b = toaster()

        render(
            <>
                <a.Container inline data-testid="a" />
                <b.Container inline data-testid="b" />
            </>
        )

        act(() => {
            void a.create(Confirm).pop({ label: 'from A' })
        })

        expect(screen.getByTestId('a').textContent).toContain('from A')
        expect(screen.getByTestId('b').textContent).toBe('')
        expect(b.hasActive()).toBe(false)
    })
})

describe('useDisposeEffect', () => {
    it('keeps the toast mounted until finish() is called', async () => {
        const t = toaster()
        let finish: (() => void) | undefined
        const cleanupFn = vi.fn()

        function Animated({ resolve }: { resolve: () => void }) {
            useDisposeEffect((done) => {
                finish = done

                return cleanupFn
            })

            return <button onClick={() => resolve()}>Animated</button>
        }

        render(<t.Container />)

        let p!: Promise<void>
        act(() => {
            p = t.create(Animated).pop()
        })

        fireEvent.click(screen.getByText('Animated'))
        await p
        await flush()

        // Disposal has begun, but the toast is still on screen.
        expect(finish).toBeTypeOf('function')
        expect(screen.queryByText('Animated')).not.toBeNull()
        expect(t.hasActive()).toBe(false)

        act(() => {
            finish!()
        })

        await flush()

        expect(screen.queryByText('Animated')).toBeNull()
        expect(cleanupFn).toHaveBeenCalledTimes(1)
    })

    it('is harmless outside of a toaster', () => {
        function Standalone() {
            useDisposeEffect()

            return <span>standalone</span>
        }

        expect(() => render(<Standalone />)).not.toThrow()
    })
})

describe('known bugs', () => {
    // BUG: `disposeFinish` is only resolved by `useDisposeEffect`, so a toast
    // that never calls the hook stays mounted forever after settling. This
    // includes the `Confirm` example in the README. Flip to `it` once fixed.
    it.fails('a toast that does not call useDisposeEffect is removed after settling', async () => {
        const t = toaster()

        function Plain({ resolve }: { resolve: () => void }) {
            return <button onClick={() => resolve()}>Plain</button>
        }

        render(<t.Container />)

        let p!: Promise<void>
        act(() => {
            p = t.create(Plain).pop()
        })

        fireEvent.click(screen.getByText('Plain'))
        await p
        await flush()

        expect(screen.queryByText('Plain')).toBeNull()
    })
})
