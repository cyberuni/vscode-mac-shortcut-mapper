/** Parses JSON with comments and trailing commas, the format of VS Code's keybinding files. */
export function parseJsonc(text: string): unknown {
	const withoutComments = text
		.replace(/^\uFEFF/, '')
		.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, string) => string ?? '')
	return JSON.parse(withoutComments.replace(/("(?:\\.|[^"\\])*")|,(?=\s*[\]}])/g, (_, string) => string ?? ''))
}
