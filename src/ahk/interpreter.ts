import * as fs from 'node:fs'
import * as path from 'node:path'
import { workspace } from 'vscode'
import { CONFIG_AUTO_HOT_KEY_PATH, NAME } from '../constants'

/** The configured AutoHotkey path, or the first install found. */
export function getInterpreterPath() {
	const configured = workspace.getConfiguration(NAME).get<string>(CONFIG_AUTO_HOT_KEY_PATH)
	if (configured) return configured
	const { ProgramFiles, LOCALAPPDATA } = process.env
	return [ProgramFiles, LOCALAPPDATA && path.join(LOCALAPPDATA, 'Programs')]
		.filter((root) => root !== undefined)
		.map((root) => path.join(root, 'AutoHotkey', 'v2', 'AutoHotkey64.exe'))
		.find((file) => fs.existsSync(file))
}
