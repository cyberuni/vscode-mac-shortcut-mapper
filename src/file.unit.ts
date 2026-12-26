import * as assert from 'node:assert'
import * as vscode from 'vscode'
import { getDeployedFileUrl } from './file'

suite('getDeployedFileUrl Tests', () => {
	const mockContext: vscode.ExtensionContext = {
		globalStorageUri: vscode.Uri.file('/mock/global/storage'),
		// Other properties of ExtensionContext are not used in this function
	} as any

	test('should return correct deployed file URL for a given appKey', () => {
		const appKey = 'test-app'
		const expectedUri = vscode.Uri.file('/mock/global/storage/autohotkey/test-app.ahk')

		const result = getDeployedFileUrl(mockContext, appKey)

		assert.strictEqual(result.toString(), expectedUri.toString())
	})
})
