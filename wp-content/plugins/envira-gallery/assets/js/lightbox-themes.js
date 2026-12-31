/**
 * Lightbox theme helpers for the gallery settings screen.
 *
 * Only the legacy lightbox themes read the Caption Position (title_display)
 * setting; every other theme gets caption_position = false on the front end
 * (see envirabox_legecy_themes() in envira-gallery/src/Functions/themes.php).
 */

/**
 * Fallback used when the localized list is missing (script printed without
 * its data). Keep in sync with envirabox_legecy_themes().
 */
export const DEFAULT_LEGACY_LIGHTBOX_THEMES = [
	'base',
	'captioned',
	'polaroid',
	'showcase',
	'sleek',
	'subtle'
];

/**
 * Return the legacy lightbox theme slugs.
 *
 * @param {Object|undefined} data Localized data (window.envira_conditional_fields).
 * @return {string[]} Theme slugs.
 */
export function getLegacyLightboxThemes(data) {
	const list = data && data.legacy_lightbox_themes;

	if (Array.isArray(list) && list.length) {
		return list.map(String);
	}

	return DEFAULT_LEGACY_LIGHTBOX_THEMES.slice();
}
