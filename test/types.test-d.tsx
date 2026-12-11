/**
 * Compile-time checks for `create()` typings. Checked by `npm run typecheck`.
 */
import { toaster } from '../src'

const t = toaster()

function NoProps({ resolve }: { resolve: () => void }) {
    return <button onClick={() => resolve()} />
}

function Required({ resolve }: { resolve: (v: string) => void; name: string }) {
    return <button onClick={() => resolve('x')} />
}

function Optional({ resolve }: { resolve: (v: number) => void; n?: number }) {
    return <button onClick={() => resolve(1)} />
}

export async function checks() {
    const a: void = await t.create(NoProps).pop()
    // @ts-expect-error no props accepted
    await t.create(NoProps).pop({ foo: 1 })

    const b: string = await t.create(Required).pop({ name: 'x' })
    // @ts-expect-error props are required
    await t.create(Required).pop()
    // @ts-expect-error resolve is not a passable prop
    await t.create(Required).pop({ name: 'x', resolve: () => {} })

    const c: number = await t.create(Optional).pop()
    const d: number = await t.create(Optional).pop({ n: 2 })
    // @ts-expect-error wrong prop type
    await t.create(Optional).pop({ n: 'nope' })

    return [a, b, c, d]
}
