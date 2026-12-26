# mac-shortcut-mapper

## 1.3.0

### Minor Changes

- 54b4943: Mac shortcuts are now real `win+…` keybindings that you can see, change and remove in the Keyboard Shortcuts editor. AutoHotkey only keeps Windows from taking the keys and gets them to the editor.
  
  New: shortcut groups you can turn off, `passToWindows` to leave keys to Windows, and pause/resume (`ctrl+alt+win+m`, the status bar, or a command). AutoHotkey now exits when the last window closes, and the `autoHotKeyPath` setting is read.
  
  If you edited the `.ahk` script an earlier version deployed, it is no longer run. It is left where it was; move your changes to VS Code keybindings.

### Patch Changes

- 83c2232: Add an extension icon.
- 99d836f: Ship only the files the extension loads. The package no longer carries repository tooling, keybinding reference dumps, or compiled tests.

## 1.2.2 ([compare](https://github.com/cyberuni/vscode-mac-shortcut-mapper/compare/v1.2.1...v1.2.2)) (2026-08-09)


### Bug Fixes

* install @vscode/vsce, not the deprecated vsce package ([3512c23](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/3512c23a819446ad4b77f7cbf2075fdceb674ba8)), closes [#48](https://github.com/cyberuni/vscode-mac-shortcut-mapper/issues/48)
* stop biome formatting the generated skills-lock.json ([d70d33d](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/d70d33df821040cb640efb16507e40189ea883a1)), closes [#48](https://github.com/cyberuni/vscode-mac-shortcut-mapper/issues/48)

## [1.2.1](https://github.com/cyberuni/vscode-mac-shortcut-mapper/compare/v1.2.0...v1.2.1) (2026-05-19)


### Bug Fixes

* format skills-lock.json with tabs for biome ([de522e0](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/de522e0049305524793553ada3ceee8223153090))

# [1.2.0](https://github.com/cyberuni/vscode-mac-shortcut-mapper/compare/v1.1.0...v1.2.0) (2026-04-19)


### Features

* add Google Antigravity support ([2258fd0](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/2258fd098ecf55b6ae9a50478df209d64e51c7ec))

# [1.1.0](https://github.com/cyberuni/vscode-mac-shortcut-mapper/compare/v1.0.0...v1.1.0) (2025-10-06)


### Features

* add windsurf support ([5f7cdfe](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/5f7cdfe2bcce0f84115b702835eb4e4a2122546d))

# 1.0.0 (2025-07-14)


### Bug Fixes

* enable condition ([b55e9ed](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/b55e9ed65a190ba5760951bf42c8be0d59b8a330))
* keep insiders deploy as different script ([74b3c04](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/74b3c049cbff891d85beef386f9d196f3d9b7a5a))
* Passthrough `shift+win+k` ([7dc5f10](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/7dc5f10e6d2668669e3540650b97dcf30f19491f))
* path ([83981b7](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/83981b7e4a570d7c1b8fd0d0401d77da93d3b2fa))
* suppert older version of vscode ([991eba2](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/991eba2cb06efd1785a728da964ae375f61d9478))
* support insiders ([d8af27f](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/d8af27f667a027f036d7060d1ac76a54ed1090c5))
* use hardcoded path for now ([a8a702a](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/a8a702a6f068f918c7a503e0f48a6033d49f33f9))


### Features

* add #i support ([4ffa343](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/4ffa343e90f7ed2f65ffcc72968786ebb39c9d6e))
* Add `[cmd+r]`, `[cmd+n]` ([ff5d29e](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/ff5d29e4d1308a072fab9ab261ac9e725cd191be))
* Add `win+b` -> `ctrl+b` ([f130a56](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/f130a5632a7a05efcd029e511df0ac3d1c1c6b0f))
* add cursor config ([64bfb0e](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/64bfb0e478e92f4810b40bfcea29d6ab1a7e6853))
* add insiders ([0cd39e0](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/0cd39e0cc7b82dafff1db1db062cf51a229536d8))
* release version 0.4.0 with new shortcut mappings ([3b43c40](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/3b43c40a5d233d63f230d818150f4bd83eb6920f))
* support insider ([842f2b1](https://github.com/cyberuni/vscode-mac-shortcut-mapper/commit/842f2b1ff4c0d59e5fe22c6980403cbce3189c11))

# Change Log

## 0.5.0

### Minor Changes

- ff5d29e: Add `[cmd+r]` cursor version of `[cmd+k]`.
  Add `[cmd+n]`.

## 0.4.0

### Minor Changes

- Add new shortcut mappings:

  - Toggle primary sidebar visibility (⌘B)
  - Zoom in (⌘=)
  - Zoom out (⌘-)
  - Toggle terminal (⌘`)

## 0.3.0

### Minor Changes

- f130a56: Add `win+b` -> `ctrl+b`

### Patch Changes

- 7dc5f10: Passthrough `shift+win+k`

## 0.2.1

### Patch Changes

- Add log channel.
  Fix AutoHotKey path.

## 0.2.0

### Minor Changes

- Add cursor support, and add path config.

## 0.1.1

### Patch Changes

- Fix enable condition

## 0.1.0

### Minor Changes

- Add Insiders support

## [Unreleased]

- Initial release
