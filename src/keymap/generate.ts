import { normalizeKey } from './key'
import { adaptForWindows, type Group, groupOf, type Keybinding, LEFT_TO_WINDOWS, macOnlyReason } from './rules'

export interface ContributedKeybinding {
	win: string
	command: string
	when: string
	args?: unknown
}

export interface Exclusion {
	key: string
	command: string
	reason: string
}

export function groupSetting(group: Group) {
	return `config.macos-key-mapper.groups.${group}`
}

export function usesCmd(binding: Keybinding) {
	return /(^|[+\s])cmd(\+|$)/.test(binding.key)
}

/** Turns every Mac default that uses Cmd into a `win+...` keybinding or an exclusion. */
export function generate(macDefaults: Keybinding[]) {
	const keybindings: ContributedKeybinding[] = []
	const exclusions: Exclusion[] = []
	for (const mac of macDefaults.filter(usesCmd)) {
		const win = normalizeKey(mac.key)
		const reserved = win.split(' ').find((stroke) => stroke in LEFT_TO_WINDOWS)
		const reason = reserved ? LEFT_TO_WINDOWS[reserved] : macOnlyReason(mac)
		if (reason) {
			exclusions.push({ key: mac.key, command: mac.command, reason })
			continue
		}
		const { command, when, args } = adaptForWindows(mac)
		const enabled = groupSetting(groupOf(mac))
		keybindings.push({
			win,
			command,
			when: when ? `${enabled} && (${when})` : enabled,
			...(args === undefined ? {} : { args }),
		})
	}
	return { keybindings, exclusions }
}
