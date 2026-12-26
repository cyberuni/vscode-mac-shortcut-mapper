// The decisions the generator applies to `default-keybindings-mac.jsonc`.

export const GROUPS = {
	general: 'Files, debug, testing, source control, settings and everything not in another group.',
	editing: 'Editing: copy, paste, undo, comment, indent, fold and suggestions.',
	cursorMovement: 'Cursor and selection movement, in the editor, lists and pickers.',
	search: 'Find and replace.',
	tabsAndLayout: 'Editor tabs, editor groups, side bar, panel, views and zoom.',
	terminal: 'The integrated terminal.',
	aiChat: 'Chat and inline chat.',
} as const

export type Group = keyof typeof GROUPS

export interface Keybinding {
	key: string
	command: string
	when?: string
	args?: unknown
}

/** Chord parts Windows keeps. A binding that needs one of them cannot work. */
export const LEFT_TO_WINDOWS: Record<string, string> = {
	'win+q': 'Cmd+Q: Win+Q stays with Windows (Search).',
	'win+tab': 'Cmd+Tab: Win+Tab stays with Windows (Task View).',
	'win+space': 'Cmd+Space: Win+Space stays with Windows (input language).',
	'win+l': 'Win+L locks Windows and cannot be intercepted.',
}

/** Mac-only bindings with no way to work on Windows. */
export function macOnlyReason(binding: Keybinding): string | undefined {
	if (binding.when === 'false') return 'Never active: its `when` clause is `false`.'
}

/** Changes that make a Mac default work on Windows. */
export function adaptForWindows(binding: Keybinding): Keybinding {
	// The combined "open file or folder" dialog exists only on macOS.
	if (binding.command === 'workbench.action.files.openFileFolder') {
		return { key: binding.key, command: 'workbench.action.files.openFile' }
	}
	// macOS shells take Ctrl+A and Ctrl+E for line start and end. PowerShell does not, so send Home and End.
	if (binding.command === 'workbench.action.terminal.sendSequence') {
		const text = (binding.args as { text?: string } | undefined)?.text
		if (text === '\u0001') return { ...binding, args: { text: '\u001b[H' } }
		if (text === '\u0005') return { ...binding, args: { text: '\u001b[F' } }
	}
	return binding
}

// The first match wins.
const GROUP_PATTERNS: [Group, (command: string, when: string) => boolean][] = [
	['terminal', (c, w) => /terminal/i.test(c) || /(?<!!)\bterminalFocus\b/.test(w)],
	['aiChat', (c) => /chat/i.test(c)],
	[
		'search',
		(c) => /find|search|replace/i.test(c) && !/^(editor\.action\.addSelection|editor\.action\.inPlaceReplace)/.test(c),
	],
	[
		'cursorMovement',
		(c) =>
			/^(cursor|list\.|quickInput\.|scroll|select(Next|Prev)|widgetNavigation|expandLineSelection|editor\.action\.(smartSelect|jumpToBracket|goToTopHover|goToBottomHover|insertCursor)|notebook\.(focus|cell\.focus)|interactive\.scroll)/.test(
				c,
			),
	],
	[
		'tabsAndLayout',
		(c) =>
			/^(views\.|workbench\.view\.|workbench\.actions\.view\.|workbench\.files\.action\.focusOpenEditorsView|workbench\.debug\.action\.toggleRepl|workbench\.action\.(close|focus|move|split|next|previous|toggle|zoom|keep|pin|unpin|join|reopen|showAllEditors|lastEditor|copyEditor|newWindow|output\.))/.test(
				c,
			) && !/toggleDevTools/.test(c),
	],
	[
		'editing',
		(c) =>
			/^(editor\.|exec(Copy|Cut|Paste)|undo|redo|delete|filesExplorer\.|notebook\.|focusSuggestion|toggleSuggestionDetails|acceptRename|acceptSelectedCodeAction|previewSelectedCodeAction)/.test(
				c,
			),
	],
]

export function groupOf(binding: Keybinding): Group {
	return GROUP_PATTERNS.find(([, matches]) => matches(binding.command, binding.when ?? ''))?.[0] ?? 'general'
}
