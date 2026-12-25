---
"mac-shortcut-mapper": minor
---

Mac shortcuts are now real `win+…` keybindings that you can see, change and remove in the Keyboard Shortcuts editor. AutoHotkey only keeps Windows from taking the keys and gets them to the editor.

New: shortcut groups you can turn off, `passToWindows` to leave keys to Windows, and pause/resume (`ctrl+alt+win+m`, the status bar, or a command). AutoHotkey now exits when the last window closes, and the `autoHotKeyPath` setting is read.

If you edited the `.ahk` script an earlier version deployed, it is no longer run. It is left where it was; move your changes to VS Code keybindings.
