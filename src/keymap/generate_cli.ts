// Writes the generated keybindings into package.json. Run it with `pnpm generate`.
import * as fs from 'node:fs'
import * as path from 'node:path'
import { renderPackageJson } from './render'

const root = path.resolve(__dirname, '..', '..')
const file = path.join(root, 'package.json')
const macDefaults = fs.readFileSync(path.join(root, 'default-keybindings-mac.jsonc'), 'utf8')

fs.writeFileSync(file, renderPackageJson(fs.readFileSync(file, 'utf8'), macDefaults))
