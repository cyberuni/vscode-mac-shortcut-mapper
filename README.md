# [vscode-macos-key-mapper](https://marketplace.visualstudio.com/items?itemName=unional.mac-shortcut-mapper)

This is a Visual Studio Code extension that allows users to mimic their MacOS keyboard shortcuts in Windows.

## Features

Keybindings in MacOS heavily rely on the Command (⌘) key.
In Windows, the equivalent key is the Windows (⊞) key,
which Windows itself takes for system shortcuts.

This extension contributes the Mac default shortcuts as real `win+…` keybindings,
and uses [AutoHotkey](https://www.autohotkey.com/) only to keep Windows from taking those keys
while the editor is active. `⌘S` is `win+s`, `⌘⇧P` is `shift+win+p`, `⌥⌘←` is `alt+win+left`.

## Requirements

Install [AutoHotkey v2](https://www.autohotkey.com/). The extension finds it in its usual install folders;
set `macos-key-mapper.autoHotKeyPath` if it is somewhere else.

## Customize

Change, remove or add shortcuts in the Keyboard Shortcuts editor (`Preferences: Open Keyboard Shortcuts`),
as with any VS Code shortcut.
A `win+…` key you bind yourself is taken from Windows too.

- Removing a shortcut does not give the key back to Windows. Use `passToWindows` or turn off its group.
- AutoHotkey hands the editor only the keys some shortcut uses. To record a `win+…` key that no shortcut uses yet,
  add it to `keybindings.json` by hand first.

### Give keys back to Windows

`Win+Shift+S` is Save As, as on the Mac. To get the Windows screenshot tool back:

```json
"macos-key-mapper.passToWindows": ["win+shift+s"]
```

You can also turn off a whole group. A key that another group still uses stays taken.

| Setting | Shortcuts |
|---|---|
| `macos-key-mapper.groups.editing` | Copy, paste, undo, comment, indent, fold, suggestions |
| `macos-key-mapper.groups.cursorMovement` | Cursor and selection movement, in the editor, lists and pickers |
| `macos-key-mapper.groups.search` | Find and replace |
| `macos-key-mapper.groups.tabsAndLayout` | Tabs, editor groups, side bar, panel, views, zoom |
| `macos-key-mapper.groups.terminal` | Integrated terminal |
| `macos-key-mapper.groups.aiChat` | Chat and inline chat |
| `macos-key-mapper.groups.general` | Everything else: files, debug, testing, source control, settings |

`Win+L`, `Win+Tab`, `Win+Space` and `Win+Q` always stay with Windows.
Mac shortcuts that need one of them, such as `⌘L` (select line), have no `win+…` default.

### Pause and resume

Press `Ctrl+Alt+Win+M` in an editor window, click the status bar item, or run
`MacOS Key Mapper: Pause or Resume Shortcuts`.
While paused, Windows has all its keys back, in every editor window.
AutoHotkey handles the shortcut itself, so it works even when the editor is stuck.
Change it with `macos-key-mapper.pauseShortcut`.

AutoHotkey exits when the last editor window closes, or when the extension stops.

## Upgrading from 1.2

Earlier versions copied an `.ahk` script into the extension's storage folder and ran it.
That copy is no longer run or changed. If you edited it, move your changes to VS Code keybindings.

## Development

`contributes.keybindings` in `package.json` is generated from `default-keybindings-mac.jsonc`.
After changing that file or `src/keymap/`, run `pnpm generate`. A test fails when the output is stale.
The groups, exclusions and Windows adaptations are in `src/keymap/rules.ts`.
