import * as assert from 'node:assert'
import * as fs from 'node:fs'
import * as os from 'node:os'
import * as path from 'node:path'
import { capturedStrokes, type MappingOptions, renderConfig } from './mapping'
import { getPauseFile, isPaused, togglePause } from './pause'
import { readUserKeybindings, userKeybindingFiles } from './user_keybindings'

const contributed: MappingOptions['contributed'] = JSON.parse(
	fs.readFileSync(path.resolve(__dirname, '..', 'package.json'), 'utf8'),
).contributes.keybindings

const strokes = (options: Partial<MappingOptions> = {}) =>
	capturedStrokes({
		contributed,
		user: [],
		isGroupEnabled: () => true,
		passToWindows: [],
		pauseShortcut: 'ctrl+alt+win+m',
		...options,
	})

suite('captured keys', () => {
	test('turning a group off gives the keys only it uses back to Windows', () => {
		assert.ok(strokes().includes('alt+win+0'))

		assert.ok(!strokes({ isGroupEnabled: (group) => group !== 'tabsAndLayout' }).includes('alt+win+0'))
	})

	test('a key another group still uses stays', () => {
		assert.ok(strokes({ isGroupEnabled: (group) => group !== 'terminal' }).includes('win+c'))
	})

	test('with every group off, no default key is taken', () => {
		assert.deepStrictEqual(strokes({ isGroupEnabled: () => false }), [])
	})

	test('passToWindows gives the listed keys back, in any spelling', () => {
		assert.ok(strokes().includes('shift+win+s'))

		const captured = strokes({ passToWindows: ['Win+Shift+S', 'cmd+e'] })

		assert.ok(!captured.includes('shift+win+s'))
		assert.ok(!captured.includes('win+e'))
		assert.ok(captured.includes('win+s'))
	})

	test('a setting written as null does not stop the key list', () => {
		const captured = strokes({ passToWindows: null, pauseShortcut: null })

		assert.ok(captured.includes('win+s'))
		assert.ok(renderConfig('Code.exe', null, captured).includes('pause\t^!#vk4D'))
	})

	test('takes a win key the user bound, and ignores a removal', () => {
		const user = [
			{ key: 'cmd+alt+y', command: 'a' },
			{ key: 'win+y', command: '-b' },
			{ key: 'ctrl+y', command: 'c' },
		]

		assert.deepStrictEqual(strokes({ user, isGroupEnabled: () => false }), ['alt+win+y'])
	})

	test('never takes Win+L, Win+Tab, Win+Space, Win+Q or the pause shortcut', () => {
		const user = ['win+l', 'win+tab', 'win+space', 'win+q', 'ctrl+alt+win+m'].map((key) => ({ key, command: 'a' }))

		assert.deepStrictEqual(strokes({ user, isGroupEnabled: () => false }), [])
	})

	test('renders the AutoHotkey key list', () => {
		assert.strictEqual(
			renderConfig('Code.exe', 'ctrl+alt+win+m', ['shift+win+s', 'alt+win+left']),
			'exe\tCode.exe\npause\t^!#vk4D\nkey\t+#vk53\tvk53\nkey\t!#Left\tLeft\n',
		)
	})

	test('every contributed key has an AutoHotkey name', () => {
		const all = strokes()

		assert.strictEqual(renderConfig('Code.exe', 'ctrl+alt+win+m', all).split('\n').length - 3, all.length)
	})
})

suite('pause state', () => {
	test('toggles a file that AutoHotkey reads', () => {
		const file = getPauseFile(fs.mkdtempSync(path.join(os.tmpdir(), 'msm-')))

		togglePause(file)
		assert.ok(isPaused(file))
		togglePause(file)
		assert.ok(!isPaused(file))
	})
})

suite('user keybindings', () => {
	test('reads the default profile and other profiles, with comments', () => {
		const user = fs.mkdtempSync(path.join(os.tmpdir(), 'msm-'))
		fs.mkdirSync(path.join(user, 'profiles', 'abc'), { recursive: true })
		fs.writeFileSync(path.join(user, 'keybindings.json'), '// mine\n[{ "key": "win+y", "command": "a" },]')
		fs.writeFileSync(path.join(user, 'profiles', 'abc', 'keybindings.json'), '[{ "key": "win+u", "command": "b" }]')

		const files = userKeybindingFiles(path.join(user, 'globalStorage', 'unional.mac-shortcut-mapper'))

		assert.deepStrictEqual(
			readUserKeybindings(files).map(({ key }) => key),
			['win+y', 'win+u'],
		)
	})
})
