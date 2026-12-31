/**
 * Instance tokens: only markup Envira printed in this request is treated as a gallery (#5771).
 *
 * PHP prints a random data-envira-instance token on every gallery wrap, container and link it renders,
 * and registers the same token in window.envira_instances from an inline script. Post or comment content
 * can copy Envira's classes, IDs and data-* attributes, but it cannot run a script, so it cannot add its
 * own token to that list. The list is only trusted when it is a real array: an injected element with
 * id="envira_instances" turns the global into an element, never into an array.
 */

const ATTR = 'data-envira-instance';

// Script types the browser runs as classic JavaScript (what wp_get_inline_script_tag() prints), plus
// the types delay-JS optimizers (WP Rocket, LiteSpeed Cache, Perfmatters) give an inline script until
// they run it. A delayed registration script is still JS the page runs, and its tokens are needed when
// envira-min.js is excluded from the delay and initialises galleries first.
const JS_TYPES = [
	'text/javascript',
	'application/javascript',
	'text/ecmascript',
	'application/ecmascript',
	'rocketlazyloadscript',
	'litespeed/javascript',
	'pmdelayedscript'
];

/**
 * Returns the token on an element, or '' when it has none.
 *
 * @param {Element|jQuery} el Element.
 * @return {string} Token.
 */
export function getInstanceToken(el) {
	const node = el && el.jquery ? el[0] : el;

	if (!node || 'function' !== typeof node.getAttribute) {
		return '';
	}

	return node.getAttribute(ATTR) || '';
}

/**
 * Whether an element carries a token this request registered.
 *
 * @param {Element|jQuery} el Element.
 * @return {boolean} Trusted.
 */
export function isTrustedInstance(el) {
	const token = getInstanceToken(el);

	if ('' === token) {
		return false;
	}

	if (isRegistered(token)) {
		return true;
	}

	// Markup inserted with innerHTML (theme infinite scroll, builders) carries its registration
	// script, which innerHTML does not run. Read the tokens from those scripts instead.
	registerInertScripts();

	return isRegistered(token);
}

/**
 * Whether a token is in the registered list.
 *
 * @param {string} token Token.
 * @return {boolean} Registered.
 */
function isRegistered(token) {
	const list = window.envira_instances;

	return Array.isArray(list) && -1 !== list.indexOf(token);
}

/**
 * Adds tokens to the registered list.
 *
 * @param {string[]} tokens Tokens.
 * @return {void}
 */
export function register(tokens) {
	if (!Array.isArray(window.envira_instances)) {
		window.envira_instances = [];
	}

	(Array.isArray(tokens) ? tokens : []).forEach(function (token) {
		if ('string' === typeof token && /^e[0-9a-f]{16}$/.test(token) && !isRegistered(token)) {
			window.envira_instances.push(token);
		}
	});
}

/**
 * Registers the tokens of registration scripts that are in the document but never ran.
 *
 * A <script> element can only come from the server or from scripts on the page: wp_kses() never
 * lets post or comment content create one (it keeps at most its text, as a text node). So the
 * registration scripts in the DOM are Envira's own, whether or not they ran.
 *
 * @return {void}
 */
function registerInertScripts() {
	const re = /window\.envira_instances\.push\.apply\( window\.envira_instances, (\[[^\]]*\]) \)/;

	Array.prototype.forEach.call(document.querySelectorAll('script:not([src])'), function (script) {
		// Only script elements the browser runs as JavaScript, like the one Envira prints. A data
		// block (text/template, application/ld+json, ...) can hold content from other plugins.
		const type = (script.getAttribute('type') || '').trim().toLowerCase();
		if ('' !== type && JS_TYPES.indexOf(type) === -1) {
			return;
		}

		const match = re.exec(script.textContent || '');
		if (!match) {
			return;
		}
		try {
			register(JSON.parse(match[1]));
		} catch (e) {
			// Not a registration script.
		}
	});
}

/**
 * Returns the attribute selector that matches one token, to scope ID selectors to the element
 * Envira printed (an injected element may carry the same ID).
 *
 * @param {string} token Token.
 * @return {string} Selector, or '' for an invalid token.
 */
export function instanceSelector(token) {
	return /^e[0-9a-f]{16}$/.test(token) ? '[' + ATTR + '="' + token + '"]' : '';
}

/**
 * Registers the tokens from the X-Envira-Instances header of a response from Envira's own AJAX or
 * REST endpoints. Only callers that insert the returned markup with innerHTML need it: the markup
 * also carries its registration script, which jQuery's html()/append()/replaceWith() run, but
 * innerHTML does not. Page content cannot set a response header.
 *
 * @param {string|null} header Header value (comma-separated tokens).
 * @return {void}
 */
export function trustInstancesFromHeader(header) {
	if ('string' !== typeof header || '' === header) {
		return;
	}

	if (!Array.isArray(window.envira_instances)) {
		window.envira_instances = [];
	}

	register(header.split(',').map(token => token.trim()));
}

// Addon bundles are built separately and reach the helpers through this object.
window.EnviraInstance = {
	getInstanceToken,
	isTrustedInstance,
	instanceSelector,
	trustInstancesFromHeader,
	register
};
