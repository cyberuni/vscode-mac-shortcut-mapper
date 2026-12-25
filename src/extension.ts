import * as fs from 'node:fs'
import * as path from 'node:path'
import * as vscode from 'vscode'
import { getInterpreterPath } from './ahk/interpreter'
import { addLease, installScript, runScript, type ScriptPaths } from './ahk/process'
import { getAppKey } from './app_detector'
import { COMMAND_TOGGLE_PAUSE, NAME } from './constants'
import { getDeployedFileUrl } from './file'
import { capturedStrokes, DEFAULT_PAUSE_SHORTCUT, renderConfig } from './mapping'
import { getPauseFile, isPaused, togglePause } from './pause'
import { readUserKeybindings, userKeybindingFiles } from './user_keybindings'

const logger = vscode.window.createOutputChannel('MacOS Key Mapper', { log: true })

export function activate(context: vscode.ExtensionContext) {
	if (process.platform !== 'win32') {
		logger.info('This extension is only useful on Windows. Exiting.')
		return
	}

	const appKey = getAppKey(vscode.env.appName)
	if (!appKey) {
		logger.info(`Unsupported app: ${vscode.env.appName}, exiting.`)
		return
	}

	const storage = context.globalStorageUri.fsPath
	const pauseFile = getPauseFile()
	setupStatusBar(context, pauseFile)

	const interpreterPath = getInterpreterPath()
	if (!interpreterPath || !fs.existsSync(interpreterPath)) {
		vscode.window.showInformationMessage(
			'This extension uses AutoHotkey v2. Please install it or specify its path in the settings.',
		)
		return
	}

	const paths: ScriptPaths = {
		script: installScript(context.extensionPath, storage),
		config: path.join(storage, 'autohotkey', 'mapping.tsv'),
		clients: path.join(storage, 'autohotkey', 'clients'),
		pauseFile,
		legacyScript: getDeployedFileUrl(context, appKey).fsPath,
	}
	context.subscriptions.push(new vscode.Disposable(addLease(paths.clients)))

	const start = () => {
		const child = runScript(interpreterPath, paths)
		child.on('error', (error) => logger.error(`Failed to start AutoHotkey: ${error.message}`))
		logger.info(`Started AutoHotkey: ${interpreterPath} ${paths.script} (${child.pid})`)
	}

	/** Rewrites the key list, and restarts AutoHotkey when it changed or when `force` is set. */
	const apply = (force = false) => {
		const config = vscode.workspace.getConfiguration(NAME)
		const pauseShortcut = config.get('pauseShortcut', DEFAULT_PAUSE_SHORTCUT)
		const strokes = capturedStrokes({
			contributed: context.extension.packageJSON.contributes.keybindings,
			user: readUserKeybindings(userKeybindingFiles(storage)),
			isGroupEnabled: (group) => config.get(`groups.${group}`, true),
			passToWindows: config.get<string[]>('passToWindows', []),
			pauseShortcut,
		})
		const content = renderConfig(path.basename(process.execPath), pauseShortcut, strokes)
		const current = fs.existsSync(paths.config) ? fs.readFileSync(paths.config, 'utf8') : ''
		if (content !== current) fs.writeFileSync(paths.config, content)
		if (force || content !== current) start()
	}

	apply(true)

	context.subscriptions.push(
		vscode.workspace.onDidChangeConfiguration((event) => {
			if (event.affectsConfiguration(NAME)) apply()
		}),
		...userKeybindingFiles(storage).map((file) => watchFile(file, () => apply())),
	)
}

// The lease is a subscription, so VS Code removes it on deactivation.
export function deactivate() {}

// Polls: it also sees a file that does not exist yet, and one replaced on save.
function watchFile(file: string, onChange: () => void) {
	const listener = () => onChange()
	fs.watchFile(file, { interval: 1000 }, listener)
	return new vscode.Disposable(() => fs.unwatchFile(file, listener))
}

function setupStatusBar(context: vscode.ExtensionContext, pauseFile: string) {
	const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right)
	item.name = 'MacOS Key Mapper'
	item.command = COMMAND_TOGGLE_PAUSE
	const update = () => {
		const paused = isPaused(pauseFile)
		item.text = paused ? '$(debug-pause) Mac keys paused' : '$(keyboard) Mac keys'
		item.tooltip = paused ? 'Windows has its keys back. Click to resume.' : 'Click to give the keys back to Windows.'
		item.backgroundColor = paused ? new vscode.ThemeColor('statusBarItem.warningBackground') : undefined
	}
	update()
	item.show()
	context.subscriptions.push(
		item,
		vscode.commands.registerCommand(COMMAND_TOGGLE_PAUSE, () => {
			togglePause(pauseFile)
			update()
		}),
		watchFile(pauseFile, update),
	)
}
