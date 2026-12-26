import { generate } from './generate'
import { parseJsonc } from './jsonc'
import type { Keybinding } from './rules'

/** package.json with `contributes.keybindings` regenerated from the Mac defaults. */
export function renderPackageJson(packageJson: string, macDefaults: string) {
	const manifest = JSON.parse(packageJson)
	manifest.contributes.keybindings = generate(parseJsonc(macDefaults) as Keybinding[]).keybindings
	return `${JSON.stringify(manifest, null, '\t')}\n`
}
