import * as isoly from "isoly"
import { getLanguage } from "./getLanguage"
import { Translate } from "./Translate"
import { Translation } from "./Translation"
import { Translations } from "./Translations"

export function create(translations: Translations, language: isoly.Language | HTMLElement): Translate
export function create(translation: Translation): Translate
export function create(translations: Translations | Translation, language?: isoly.Language | HTMLElement): Translate {
	let result: Translate
	if (!language) {
		const translation = translations as Translation
		result = (message: string, ...argument: any[]) => {
			const r = translation[message]
			return !r
				? fallback(message, ...argument)
				: typeof r == "function"
				? r(...argument)
				: argument.length > 0
				? fallback(r, ...argument)
				: r
		}
	} else {
		if (!isoly.Language.is(language))
			language = getLanguage(language)
		const translation = language && (translations as Translations)[language]
		result = translation ? create(translation) : fallback
	}
	return result
}
function fallback(message: string, ...argument: any[]): string {
	return argument.reduce<string>((result, value, index) => {
		const placeholder = "$" + index
		if (!result.includes(placeholder))
			return result
		const replacement = typeof value == "object" ? String(value) : value
		if (replacement == "[object Object]") {
			console.error("Cannot interpolate an object for " + placeholder)
			return result.replace(placeholder, "")
		}
		return result.replace(placeholder, replacement)
	}, message)
}
