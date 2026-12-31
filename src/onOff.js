import { isFunction, isString, isTouchDevice } from './is.js'
import { foreach, map } from './traversal.js'
import { inArray } from './array.js'
import Mouse from './Mouse.js'
import dom from './dom.js'

const LISTENERS = new Map()
const CUSTOM_EVENTS = ['longtap', 'dbltap']
const LONGTAP_DEFAULTS = {
    delay: 800,
    moveTolerance: 40,
}
const LONGTAP_BINDING = Symbol('longtapBinding')
const ENABLED_EVENTS = new Set()

let teardownLongTap = null
let teardownDblTap = null

const supplyEvent = function (event) {
    if (ENABLED_EVENTS?.has(event)) return

    if (event === 'longtap') enableLongTap()
    if (event === 'dbltap') enableDblTap()

    ENABLED_EVENTS.add(event)
}

const enableLongTap = function () {
    const pending = new Set()

    const cancel = (entry) => {
        clearTimeout(entry.timer)
        pending.delete(entry)
    }

    const start = (ev) => {
        if (!ev.isPrimary || ev.button !== 0) return

        const pos = Mouse.getViewportPosition(ev)

        for (const el of ev.composedPath()) {
            const bindings = LISTENERS.get(el)

            if (!bindings) continue

            const tree = buildTree(ev.target, el)

            for (const bind of bindings) {
                if (bind.event !== 'longtap') continue

                const config = {
                    ...LONGTAP_DEFAULTS,
                    ...bind.options?.longtap,
                }

                for (const node of tree) {
                    if (bind.selector) {
                        if (!node.matches?.(bind.selector)) continue
                    } else if (node !== el) {
                        continue
                    }

                    const entry = {
                        pointerId: ev.pointerId,
                        startX: pos.x,
                        startY: pos.y,
                        moveTolerance: config.moveTolerance,
                        timer: null,
                    }

                    entry.timer = setTimeout(() => {
                        pending.delete(entry)

                        if (!LISTENERS.get(el)?.includes(bind)) return

                        ev.target.dispatchEvent(
                            new CustomEvent('longtap', {
                                bubbles: true,
                                cancelable: true,
                                detail: {
                                    originalEvent: ev,
                                    [LONGTAP_BINDING]: { bind, node },
                                },
                            }),
                        )
                    }, config.delay)

                    pending.add(entry)
                }
            }
        }
    }

    const move = (ev) => {
        const pos = Mouse.getViewportPosition(ev)

        for (const entry of pending) {
            if (entry.pointerId !== ev.pointerId) continue

            const distance = Math.hypot(pos.x - entry.startX, pos.y - entry.startY)

            if (distance > entry.moveTolerance) {
                cancel(entry)
            }
        }
    }

    const end = (ev) => {
        for (const entry of pending) {
            if (entry.pointerId === ev.pointerId) {
                cancel(entry)
            }
        }
    }

    document.addEventListener('pointerdown', start, true)
    document.addEventListener('pointermove', move, true)
    document.addEventListener('pointerup', end, true)
    document.addEventListener('pointercancel', end, true)

    teardownLongTap = () => {
        for (const entry of pending) {
            cancel(entry)
        }

        document.removeEventListener('pointerdown', start, true)
        document.removeEventListener('pointermove', move, true)
        document.removeEventListener('pointerup', end, true)
        document.removeEventListener('pointercancel', end, true)

        teardownLongTap = null
    }
}

const enableDblTap = function () {
    const DBLTAP_DELAY = 300
    const MOVE_TOLERANCE = 40
    let lastTapTime = 0
    let lastPos = null

    // if (isTouchDevice()) {
    //     document.addEventListener(
    //         'dblclick',
    //         (ev) => {
    //             ev.preventDefault()
    //             ev.stopPropagation()
    //             ev.stopImmediatePropagation()
    //         },
    //         { capture: true },
    //     )
    // }

    const start = (ev) => {
        const target = ev.target

        if (Date.now() - lastTapTime > DBLTAP_DELAY) {
            lastTapTime = Date.now()
            lastPos = Mouse.getViewportPosition(ev)
        } else {
            const pos = Mouse.getViewportPosition(ev)

            if (Math.hypot(pos.x - lastPos.x, pos.y - lastPos.y) <= MOVE_TOLERANCE) {
                ev.preventDefault()

                target.dispatchEvent(
                    new CustomEvent('dbltap', {
                        bubbles: true,
                        cancelable: true,
                        detail: { originalEvent: ev },
                    }),
                )
            }

            lastTapTime = Date.now()
            lastPos = pos
        }
    }

    document.addEventListener('touchstart', start, { passive: false })

    teardownDblTap = () => {
        document.removeEventListener('touchstart', start)
        teardownDblTap = null
    }
}

/**
 * @param {Element} target
 * @param {Element} el
 * @returns {Element[]}
 */
function buildTree(target, el) {
    const path = []
    let node = target.nodeType === 3 ? target.parentNode : target

    while (node) {
        path.push(node)
        if (node === el) break
        node = node.parentNode
    }

    return path
}

function createWrappedEvent(ev, currentTarget) {
    const wrappedEv = {
        _immediateStopped: false,
        _propagationStopped: false,
        originalEvent: ev,
        currentTarget,

        stopPropagation: (...args) => {
            wrappedEv._propagationStopped = true
            ev.stopPropagation(...args)
        },

        stopImmediatePropagation: (...args) => {
            wrappedEv._immediateStopped = true
            wrappedEv._propagationStopped = true
            ev.stopImmediatePropagation(...args)
        },
    }

    return new Proxy(wrappedEv, {
        get(target, prop, receiver) {
            if (prop in target) {
                return Reflect.get(target, prop, receiver)
            }

            const value = ev[prop]
            return isFunction(value) ? value.bind(ev) : value
        },
    })
}

/**
 * @param {Element|Document|Window|string} el
 * @param {string} events
 * @param {string|Element|function} selector
 * @param {function|AddEventListenerOptions|boolean} [handler]
 * @param {AddEventListenerOptions|boolean} [options]
 * @returns {Element|Document|Window|string}
 */
export function on(el, events, selector, handler, options) {
    if (isString(el)) {
        foreach(dom.find(el), (node) => {
            on(node, events, selector, handler, options)
        })

        return el
    }

    if (isFunction(selector)) {
        options = handler
        handler = selector
        selector = null
    }

    foreach(events.split(' '), (rawEvent) => {
        const [event, namespace] = rawEvent.split('.')

        const listener = (ev) => {
            if (ev.cancelBubble) return

            const tree = buildTree(ev.target, el)

            const binds = [...LISTENERS.get(el)]

            for (const node of tree) {
                let propagationStoppedOnThisNode = false

                for (const bind of binds) {
                    if (bind.event !== ev.type) continue

                    const destination = ev.detail?.[LONGTAP_BINDING]

                    if (destination) {
                        if (destination.bind !== bind) continue
                        if (destination.node !== node) continue
                    }

                    if (bind.selector) {
                        if (!node.matches(bind.selector)) continue
                    } else {
                        if (node !== el) continue
                    }

                    const wrappedEv = createWrappedEvent(ev, node)
                    bind.handler.call(node, wrappedEv)

                    if (wrappedEv._immediateStopped) return

                    if (wrappedEv._propagationStopped) {
                        propagationStoppedOnThisNode = true
                    }
                }

                if (propagationStoppedOnThisNode) return
            }
        }

        let store = LISTENERS.get(el)
        if (!store) {
            store = []
            LISTENERS.set(el, store)
        }

        if (inArray(event, CUSTOM_EVENTS)) {
            supplyEvent(event)
        }

        const events = map(store, (_, entry) => entry.event)

        if (!inArray(event, events)) {
            el.addEventListener(event, listener, options)
        }

        store.push({ event, handler, selector, listener, namespace, options })
    })

    return el
}

/**
 * @param {Element|Document|Window|string} el
 * @param {string} [events]
 * @param {string|Element|function} [selector]
 * @param {function|AddEventListenerOptions|boolean} [handler]
 * @param {AddEventListenerOptions|boolean} [options]
 * @returns {Element|Document|Window|string}
 */
export function off(el, events, selector, handler, options) {
    if (isString(el)) {
        foreach(dom.find(el), (node) => {
            off(node, events, selector, handler, options)
        })

        return el
    }

    if (isFunction(selector)) {
        options = handler
        handler = selector
        selector = null
    }

    const store = LISTENERS.get(el)
    if (!store) return el

    const evts = events ? events.split(' ') : [undefined]

    foreach(evts, (rawEvent) => {
        let [event, namespace] =
            undefined === rawEvent ? [undefined, undefined] : rawEvent.split('.')

        event = !event ? undefined : event

        const hasEvent = undefined !== event
        const hasNs = undefined !== namespace

        foreach([...store].reverse(), (l) => {
            const match =
                (!hasEvent && !hasNs) ||
                (hasEvent && !hasNs && l.event === event) ||
                (!hasEvent && hasNs && l.namespace === namespace) ||
                (hasEvent && hasNs && l.event === event && l.namespace === namespace)

            if (
                match &&
                (undefined === event || l.event === event) &&
                (undefined === handler || l.handler === handler) &&
                (undefined === selector || l.selector === selector) &&
                (undefined === namespace || l.namespace === namespace) &&
                (undefined === options || l.options === options)
            ) {
                const index = store.indexOf(l)
                index !== -1 && store.splice(index, 1)

                if (!map(store, (_, entry) => (entry.event === event ? entry : null))[0])
                    el.removeEventListener(l.event, l.listener, l.options)
            }
        })
    })

    return el
}

export function __resetCustomEventsForTests() {
    ENABLED_EVENTS.clear()
    teardownLongTap?.()
    teardownDblTap?.()
}
