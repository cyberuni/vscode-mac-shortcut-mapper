// VS Code keybinding strings, such as `ctrl+shift+win+s` or the chord `win+k win+s`.

const MODIFIERS = ['ctrl', 'shift', 'alt', 'win'] as const

export type Modifier = (typeof MODIFIERS)[number]

export interface Stroke {
	modifiers: Modifier[]
	key: string
}

export function parseStroke(stroke: string): Stroke {
	const parts = stroke.toLowerCase().split('+')
	const key = parts.pop() as string
	const given = parts.map((part) => (part === 'cmd' || part === 'meta' ? 'win' : part))
	return { modifiers: MODIFIERS.filter((modifier) => given.includes(modifier)), key }
}

export function formatStroke({ modifiers, key }: Stroke) {
	return [...modifiers, key].join('+')
}

/** Puts the modifiers in one order and spells the Windows key `win`. */
export function normalizeKey(key: string) {
	return key
		.trim()
		.split(/\s+/)
		.map((stroke) => formatStroke(parseStroke(stroke)))
		.join(' ')
}
