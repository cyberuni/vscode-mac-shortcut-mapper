import * as assert from 'node:assert'
import * as fs from 'node:fs'
import * as path from 'node:path'
import { generate, usesCmd } from './keymap/generate'
import { parseJsonc } from './keymap/jsonc'
import { renderPackageJson } from './keymap/render'
import { GROUPS, type Keybinding } from './keymap/rules'

const root = path.resolve(__dirname, '..')
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n')
const packageJson = read('package.json')
const manifest = JSON.parse(packageJson)
const macDefaults = parseJsonc(read('default-keybindings-mac.jsonc')) as Keybinding[]
const contributed: { win: string; command: string; when: string }[] = manifest.contributes.keybindings

suite('generated keybindings', () => {
	test('package.json is up to date with the Mac defaults (run `pnpm generate`)', () => {
		assert.strictEqual(renderPackageJson(packageJson, read('default-keybindings-mac.jsonc')), packageJson)
	})

	test('every Mac default that uses Cmd is contributed or excluded with a reason', () => {
		const { keybindings, exclusions } = generate(macDefaults)

		assert.strictEqual(keybindings.length + exclusions.length, macDefaults.filter(usesCmd).length)
		assert.deepStrictEqual(
			exclusions.filter(({ reason }) => !reason),
			[],
		)
		assert.deepStrictEqual(contributed, JSON.parse(JSON.stringify(keybindings)))
	})

	test('leaves Cmd+Q, Cmd+Tab, Cmd+Space and Win+L to Windows', () => {
		const strokes = contributed.flatMap(({ win }) => win.split(' '))

		for (const stroke of ['win+q', 'win+tab', 'win+space', 'win+l']) assert.ok(!strokes.includes(stroke), stroke)
		assert.ok(generate(macDefaults).exclusions.some(({ key }) => key === 'cmd+q'))
	})

	test('binds only the Windows key, guarded by the setting of one group', () => {
		for (const binding of contributed) {
			assert.ok(/(^|\+)win\+/.test(binding.win), binding.win)
			assert.ok(!('key' in binding))
			const group = binding.when.match(/^config\.macos-key-mapper\.groups\.(\w+)( && \(.*\))?$/)?.[1]
			assert.ok(group && group in GROUPS, binding.when)
		}
	})

	test('has a setting for every group', () => {
		for (const group of Object.keys(GROUPS)) {
			const setting = manifest.contributes.configuration.properties[`macos-key-mapper.groups.${group}`]
			assert.strictEqual(setting?.default, true, group)
			assert.ok(
				contributed.some(({ when }) => when.includes(`groups.${group}`)),
				group,
			)
		}
	})

	test('keeps Win+Shift+S as Save As', () => {
		assert.ok(contributed.some((b) => b.win === 'shift+win+s' && b.command === 'workbench.action.files.saveAs'))
	})
})
