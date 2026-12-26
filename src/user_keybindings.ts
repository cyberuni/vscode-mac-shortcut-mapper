// The user's own keybindings, so that a `win+...` key they bind reaches the editor too.
import * as fs from 'node:fs'
import * as path from 'node:path'
import { parseJsonc } from './keymap/jsonc'

/** keybindings.json of the default profile and of every other profile, whether or not it exists yet. */
export function userKeybindingFiles(globalStoragePath: string) {
	// <user data>/User/globalStorage/<extension id>
	const userDir = path.resolve(globalStoragePath, '..', '..')
	const profiles = path.join(userDir, 'profiles')
	const names = fs.existsSync(profiles) ? fs.readdirSync(profiles) : []
	return [userDir, ...names.map((name) => path.join(profiles, name))].map((dir) => path.join(dir, 'keybindings.json'))
}

export function readUserKeybindings(files: string[]): { key?: string; command?: string }[] {
	return files.flatMap((file) => {
		try {
			const entries = parseJsonc(fs.readFileSync(file, 'utf8'))
			return Array.isArray(entries) ? entries : []
		} catch {
			// Missing, or half typed. The next save is read again.
			return []
		}
	})
}
