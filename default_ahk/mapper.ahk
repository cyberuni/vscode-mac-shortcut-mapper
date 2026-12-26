; Takes the listed `win+...` keys from Windows while the editor is active, and sends them to its window,
; so that the editor's own keybindings handle them. The extension writes the list; do not edit this copy.
; Arguments: key list, lease folder, pause file, script of an earlier version.
#Requires AutoHotkey v2.0
#SingleInstance Force
#UseHook

Persistent
; MaskStartMenu replaces AutoHotkey's own mask, which presses a key down that the editor receives:
; the Keyboard Shortcuts editor records it as the second half of a chord.
A_MenuMaskKey := "vk00sc000"
A_MaxHotkeysPerInterval := 1000

configFile := A_Args[1], leaseDir := A_Args[2], pauseFile := A_Args[3], legacyScript := A_Args[4]

global editorExe := "", pauseKey := "", keys := []
for line in StrSplit(FileRead(configFile, "UTF-8"), "`n", "`r") {
    part := StrSplit(line, "`t")
    switch part.Length ? part[1] : "" {
        case "exe": editorExe := part[2]
        case "pause": pauseKey := part[2]
        case "key": keys.Push({ hotkey: part[2], key: part[3] })
    }
}

CloseLegacy(legacyScript)

EditorWindow(*) => WinActive("ahk_class Chrome_WidgetWin_1 ahk_exe " editorExe)
EditorDialog(*) => WinActive("ahk_class #32770 ahk_exe " editorExe)

HotIf EditorWindow
for item in keys {
    ; One key that AutoHotkey rejects must not take the others with it.
    try Hotkey(item.hotkey, Forward.Bind(item.key, InStr(item.hotkey, "!") && !InStr(item.hotkey, "^")))
}

; Native open and save dialogs are not the workbench: they only know Ctrl.
HotIf EditorDialog
for key in ["c", "v", "x", "z", "a"]
    Hotkey("#" key, SendCtrl.Bind(key))

HotIf (*) => EditorWindow() || EditorDialog()
try Hotkey(pauseKey, TogglePause, "S")
HotIf

Sync()
SetTimer(Sync, 250)

Forward(key, system, *) {
    MaskStartMenu()
    hwnd := WinExist("A")
    if !hwnd
        return
    vk := GetKeyVK(key), sc := GetKeySC(key)
    lp := 1 | ((sc & 0xFF) << 16) | ((sc & 0x100) ? 1 << 24 : 0)
    ; A key pressed with Alt and without Ctrl is a system key, with the context bit set.
    if system
        lp |= 1 << 29
    ; Sent, not posted: the editor's message loop turns a posted key into a typed character.
    ; SendNotifyMessage does not wait, so a stuck editor cannot stall this script.
    Notify(hwnd, system ? 0x104 : 0x100, vk, lp)
    Notify(hwnd, system ? 0x105 : 0x101, vk, lp | 0xC0000000)
}

Notify(hwnd, message, wParam, lParam) => DllCall("SendNotifyMessageW", "Ptr", hwnd, "UInt", message, "Ptr", wParam, "Ptr", lParam)

; Releasing Win after a mapped key must not open the Start menu. A key release alone is enough for that.
MaskStartMenu() => SendInput("{Blind}{vkE8 up}")

SendCtrl(key, *) {
    MaskStartMenu()
    Send("^" key)
}

TogglePause(*) {
    MaskStartMenu()
    if FileExist(pauseFile) {
        try FileDelete(pauseFile)
    } else {
        SplitPath(pauseFile, , &dir)
        DirCreate(dir)
        try FileAppend("", pauseFile)
    }
    Sync()
}

; Follows the pause file, and exits once no editor window holds a lease.
Sync() {
    Suspend(FileExist(pauseFile) ? true : false)
    alive := 0
    loop files leaseDir "\*" {
        pid := IsInteger(A_LoopFileName) ? Integer(A_LoopFileName) : 0
        running := false
        ; The name check guards against a process id Windows gave to another program.
        try running := pid && ProcessExist(pid) && ProcessGetName(pid) = editorExe
        if running
            alive += 1
        else
            try FileDelete(A_LoopFileFullPath)
    }
    if !alive
        ExitApp()
}

CloseLegacy(script) {
    DetectHiddenWindows(true)
    SetTitleMatchMode(2)
    try WinClose(script " ahk_class AutoHotkey")
    DetectHiddenWindows(false)
}
