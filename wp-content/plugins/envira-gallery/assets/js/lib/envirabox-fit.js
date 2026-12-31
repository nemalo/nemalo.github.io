/**
 * Room the lightbox image leaves for the thumbnail strip (#5836).
 *
 * The strip is absolutely positioned over the stage: it never shrinks it. The themes' CSS meant to
 * push the slider up by the strip height (.envirabox-container--thumbs) never applies, because no
 * code adds that class. On short windows getFitPos also trims the vertical margin to 7% of the
 * height, so a portrait image fills the stage and the strip covers its lower edge, and a title shown
 * below the image ("outside" / "over") lands behind the strip.
 *
 * Grow the margin on the strip's side until it clears the part of the stage the strip covers, plus
 * the caption's overhang below the image when the strip is at the bottom. The margin is never
 * reduced, so themes and windows where the strip already clears the image keep their layout.
 *
 * @param {number[]}    margin          [top, right, bottom, left] in px.
 * @param {{top: number, bottom: number}}      stage           Stage box, viewport coordinates.
 * @param {{top: number, bottom: number}|null} strip           Visible strip list box (the <ul>, not its wrapper), or null when hidden.
 * @param {string}      position        Strip position option; only 'side' is read, top/bottom is measured.
 * @param {number}      overhangPx      Px the caption hangs below the image (0 when inside it).
 * @return {number[]} The margin to fit the image in.
 */
export function reserveThumbsMargin(margin, stage, strip, position, overhangPx) {
	if (!stage || !strip || !(strip.bottom > strip.top)) {
		return margin;
	}

	// The side is read from where the visible strip sits, not from the position option: the themes
	// give the wrapper both top and bottom offsets, and Legacy keeps the strip at the bottom even
	// when the option says "top".
	if ('side' === position) {
		return margin;
	}

	const stageHeight = stage.bottom - stage.top;
	const out = margin.slice();
	const atTop = strip.top + strip.bottom < stage.top + stage.bottom;
	const covered = atTop ? strip.bottom - stage.top : stage.bottom - strip.top;

	// A strip outside the stage covers nothing; one that claims half the stage or more is not a strip
	// (hidden, or not laid out yet): leave the margin alone rather than collapse the image.
	if (covered > 0 && strip.bottom - strip.top < stageHeight / 2) {
		if (atTop) {
			out[0] = Math.max(out[0], Math.ceil(covered));
		} else {
			const overhang = overhangPx > 0 ? overhangPx : 0;

			out[2] = Math.max(out[2], Math.ceil(covered + overhang));
		}
	}

	return out;
}

/**
 * Px a caption box hangs below the image, read from its CSS `bottom` offset.
 *
 * Legacy themes place the caption inside the image box with a negative `bottom` for "outside"
 * (-50px on Subtle) and "over" (-17px). A fixed or static caption (base_dark's top bar) is not
 * below the image, and a non-negative or `auto` offset means it sits inside: both count as 0.
 *
 * @param {string} cssPosition Computed `position` of the caption wrap.
 * @param {string} cssBottom   Computed `bottom` of the caption wrap.
 * @return {number} Overhang in px, 0 when none.
 */
export function captionOverhang(cssPosition, cssBottom) {
	if ('absolute' !== cssPosition) {
		return 0;
	}

	const bottom = parseFloat(cssBottom);

	return bottom < 0 ? -bottom : 0;
}
