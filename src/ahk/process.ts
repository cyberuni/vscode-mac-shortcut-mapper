// The AutoHotkey process. All windows of one editor share it: each window leaves a lease named after its
// extension host's process id, and the script exits when no lease belongs to a running process.
import { spawn as nodeSpawn } from 'node:child_process'
import * as fs from 'node:fs'
import * as path from 'node:path'

export interface ScriptPaths {
	script: string
	config: string
	clients: string
	pauseFile: string
	/** The script an earlier version deployed. A still running copy of it is closed. */
	legacyScript: string
}

/** Puts the packaged script at a path that stays the same across extension updates. */
export function installScript(extensionPath: string, storagePath: string) {
	const script = path.join(storagePath, 'autohotkey', 'mapper.ahk')
	fs.mkdirSync(path.dirname(script), { recursive: true })
	fs.copyFileSync(path.join(extensionPath, 'default_ahk', 'mapper.ahk'), script)
	return script
}

/** Writes this window's lease. The returned function removes it. */
export function addLease(clients: string, pid = process.pid) {
	const lease = path.join(clients, String(pid))
	fs.mkdirSync(clients, { recursive: true })
	fs.writeFileSync(lease, '')
	return () => fs.rmSync(lease, { force: true })
}

/**
 * Starts the script. `#SingleInstance Force` in it replaces a running copy.
 * The process is detached: it outlives this window as long as another one holds a lease.
 */
export function runScript(interpreterPath: string, paths: ScriptPaths, spawn: typeof nodeSpawn = nodeSpawn) {
	const args = [paths.script, paths.config, paths.clients, paths.pauseFile, paths.legacyScript]
	const child = spawn(interpreterPath, args, { detached: true, stdio: 'ignore' })
	child.unref()
	return child
}
