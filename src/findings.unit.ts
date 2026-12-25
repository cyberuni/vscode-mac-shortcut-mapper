// Regression tests for F1, F2 and F3 of issue 125.
import * as assert from 'node:assert'
import * as fs from 'node:fs'
import * as os from 'node:os'
import * as path from 'node:path'
import * as vscode from 'vscode'
import { getInterpreterPath } from './ahk/interpreter'
import { addLease, installScript, runScript } from './ahk/process'

const extensionPath = path.resolve(__dirname, '..')

suite('F1: the AutoHotkey path setting', () => {
	const config = () => vscode.workspace.getConfiguration('macos-key-mapper')

	teardown(() => config().update('autoHotKeyPath', undefined, vscode.ConfigurationTarget.Global))

	test('returns the path the user configured', async () => {
		await config().update('autoHotKeyPath', 'D:\\tools\\AutoHotkey64.exe', vscode.ConfigurationTarget.Global)

		assert.strictEqual(getInterpreterPath(), 'D:\\tools\\AutoHotkey64.exe')
	})

	test('contributes the default that the code falls back from', () => {
		const manifest = JSON.parse(fs.readFileSync(path.join(extensionPath, 'package.json'), 'utf8'))

		assert.strictEqual(manifest.contributes.configuration.properties['macos-key-mapper.autoHotKeyPath'].default, '')
	})
})

suite('F2: closing one of several windows', () => {
	test('leaves the mapping process to the other windows', () => {
		const calls: { file: string; options: any }[] = []
		const spawn = ((file: string, _args: string[], options: unknown) => {
			calls.push({ file, options })
			return { unref() {} }
		}) as any
		const clients = fs.mkdtempSync(path.join(os.tmpdir(), 'msm-'))
		const paths = { script: 's', config: 'c', clients, pauseFile: 'p', legacyScript: 'l' }

		const closeFirst = addLease(clients, 1)
		addLease(clients, 2)
		runScript('C:\\ahk.exe', paths, spawn)
		closeFirst()

		assert.strictEqual(calls[0].file, 'C:\\ahk.exe', 'AutoHotkey must be started without a shell in between')
		assert.ok(!calls[0].options.shell)
		assert.strictEqual(calls[0].options.detached, true)
		assert.deepStrictEqual(fs.readdirSync(clients), ['2'])
	})
})

suite('F3: a deployed script the user edited', () => {
	test('is not overwritten by a newer packaged script', () => {
		const storage = fs.mkdtempSync(path.join(os.tmpdir(), 'msm-'))
		const edited = path.join(storage, 'autohotkey', 'vscode.ahk')
		fs.mkdirSync(path.dirname(edited))
		fs.writeFileSync(edited, '; my own edit')
		fs.utimesSync(edited, new Date(2000, 0), new Date(2000, 0))

		const script = installScript(extensionPath, storage)

		assert.notStrictEqual(script, edited)
		assert.strictEqual(fs.readFileSync(edited, 'utf8'), '; my own edit')
	})
})
