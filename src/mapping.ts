// Decides which keys AutoHotkey takes from Windows.
import { toHotkey } from './ahk/keys'
import { normalizeKey } from './keymap/key'
import { type Group, LEFT_TO_WINDOWS } from './keymap/rules'

export const DEFAULT_PAUSE_SHORTCUT = 'ctrl+alt+win+m'

export interface MappingOptions {
	/** The extension's `contributes.keybindings`. */
	contributed: { win?: string; when?: string }[]
	/** Entries of the user's keybindings.json files. */
	user: { key?: string; command?: string }[]
	isGroupEnabled(group: Group): boolean
	/** As read from the settings, which hold whatever the user wrote. */
	passToWindows: unknown
	pauseShortcut: unknown
}

export function capturedStrokes({ contributed, user, isGroupEnabled, passToWindows, pauseShortcut }: MappingOptions) {
	const defaults = contributed
		.filter(({ when }) => {
			const group = when?.match(/config\.macos-key-mapper\.groups\.(\w+)/)?.[1] as Group | undefined
			return !group || isGroupEnabled(group)
		})
		.map(({ win }) => win)
	// A `-command` entry removes a keybinding, so it asks for no key.
	const own = user.filter(({ command }) => !command?.startsWith('-')).map(({ key }) => key)
	const strokes = new Set(
		[...defaults, ...own]
			.filter((key) => typeof key === 'string')
			.flatMap((key) => normalizeKey(key).split(' '))
			.filter((stroke) => /(^|\+)win\+/.test(stroke)),
	)
	const passed = Array.isArray(passToWindows) ? passToWindows : []
	for (const key of [...passed, pauseShortcut]) if (typeof key === 'string') strokes.delete(normalizeKey(key))
	for (const stroke of Object.keys(LEFT_TO_WINDOWS)) strokes.delete(stroke)
	return [...strokes].sort()
}

/** The file `default_ahk/mapper.ahk` reads: one tab-separated entry per line. */
export function renderConfig(exe: string, pauseShortcut: unknown, strokes: string[]) {
	const pause = (typeof pauseShortcut === 'string' && toHotkey(pauseShortcut)) || toHotkey(DEFAULT_PAUSE_SHORTCUT)
	const lines = [`exe\t${exe}`, `pause\t${pause?.hotkey}`]
	for (const stroke of strokes) {
		const key = toHotkey(stroke)
		if (key) lines.push(`key\t${key.hotkey}\t${key.key}`)
	}
	return `${lines.join('\n')}\n`
}
