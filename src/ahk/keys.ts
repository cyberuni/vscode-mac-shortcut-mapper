// VS Code key names as AutoHotkey key names. Virtual key codes keep letters and punctuation independent
// of AutoHotkey's own reading of the keyboard layout.
import { parseStroke } from '../keymap/key'

const hex = (code: number) => `vk${code.toString(16).toUpperCase().padStart(2, '0')}`

const NAMED: Record<string, string> = {
	';': hex(0xba),
	'=': hex(0xbb),
	',': hex(0xbc),
	'-': hex(0xbd),
	'.': hex(0xbe),
	'/': hex(0xbf),
	'`': hex(0xc0),
	'[': hex(0xdb),
	'\\': hex(0xdc),
	']': hex(0xdd),
	"'": hex(0xde),
	left: 'Left',
	up: 'Up',
	right: 'Right',
	down: 'Down',
	pageup: 'PgUp',
	pagedown: 'PgDn',
	home: 'Home',
	end: 'End',
	insert: 'Insert',
	delete: 'Delete',
	backspace: 'Backspace',
	tab: 'Tab',
	enter: 'Enter',
	escape: 'Escape',
	space: 'Space',
	numpad_multiply: 'NumpadMult',
	numpad_add: 'NumpadAdd',
	numpad_subtract: 'NumpadSub',
	numpad_decimal: 'NumpadDot',
	numpad_divide: 'NumpadDiv',
}

function keyName(key: string) {
	if (/^[a-z0-9]$/.test(key)) return hex(key.toUpperCase().charCodeAt(0))
	if (/^f([1-9]|1\d)$/.test(key)) return key.toUpperCase()
	if (/^numpad\d$/.test(key)) return `Numpad${key.slice(-1)}`
	return Object.hasOwn(NAMED, key) ? NAMED[key] : undefined
}

const SYMBOLS = { ctrl: '^', shift: '+', alt: '!', win: '#' } as const

/** `ctrl+win+s` as the AutoHotkey hotkey `^#vk53`, or `undefined` for a key AutoHotkey is not given. */
export function toHotkey(stroke: string) {
	const { modifiers, key } = parseStroke(stroke)
	const name = keyName(key)
	return name ? { hotkey: modifiers.map((m) => SYMBOLS[m]).join('') + name, key: name } : undefined
}
