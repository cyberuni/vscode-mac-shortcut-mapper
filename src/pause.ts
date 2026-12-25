// Pause state is a file, shared with AutoHotkey and with other windows and editors.
import * as fs from 'node:fs'
import * as os from 'node:os'
import * as path from 'node:path'

export function getPauseFile(appData = process.env.APPDATA ?? os.homedir()) {
	return path.join(appData, 'mac-shortcut-mapper', 'paused')
}

export function isPaused(file: string) {
	return fs.existsSync(file)
}

export function togglePause(file: string) {
	if (isPaused(file)) {
		fs.rmSync(file, { force: true })
	} else {
		fs.mkdirSync(path.dirname(file), { recursive: true })
		fs.writeFileSync(file, '')
	}
}
