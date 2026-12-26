import * as vscode from 'vscode'

export function getDeployedFileUrl(context: vscode.ExtensionContext, appKey: string) {
	// Where versions up to 1.2 copied their script, which users may have edited.
	const fileName = `${appKey}.ahk`
	return vscode.Uri.joinPath(context.globalStorageUri, 'autohotkey', fileName)
}
