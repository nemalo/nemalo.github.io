/*!
 * Justified Gallery / Envira Extensions and Overrides - v3.6.2
 * Copyright (c) 2016 David Bisset, Benjamin Rojas
 * Licensed under the MIT license.
 */

(function($) {
	var justifiedGallery = $.fn.justifiedGallery,
		EnviraJustifiedGallery = {};

	$.fn.enviraJustifiedGallery = function() {
		var obj = justifiedGallery.apply(this, arguments);
		EnviraJustifiedGallery = obj.data('jg.controller');

		if (EnviraJustifiedGallery !== undefined) {
			EnviraJustifiedGallery.displayEntryCaption = function($entry) {
				var $image = this.imgFromEntry($entry);

				if ($image !== null && this.settings.captions) {
					var $imgCaption = this.captionFromEntry($entry);

					// Create it if it doesn't exists
					if ($imgCaption === null) {
						// Read the raw attribute, not .data(): jQuery turns "101" into a
						// number, "true"/"false" into booleans, "null" into null and
						// JSON-like text into objects, and those titles then got no
						// caption at all (#5238).
						var caption = $image.attr('data-automatic-caption');

						// The browser has already decoded the attribute once, which
						// leaves the caption's HTML: tag-stripped text for galleries,
						// plus the image-count <span> that Albums adds. Do not decode
						// it again: that turned entity-encoded markup in a title
						// (&lt;img onerror=...&gt;) into live HTML.
						if (
							typeof caption === 'string' &&
							this.isValidCaption(caption)
						) {
							// Create only we found something
							$imgCaption = $(
								'<div class="caption">' + caption + '</div>',
							);
							$image.after($imgCaption);
							$entry.data('jg.createdCaption', true);
						}
					}

					// Create events (we check again the $imgCaption because it can be still inexistent)
					if ($imgCaption !== null) {
						if (!this.settings.cssAnimation) {
							$imgCaption
								.stop()
								.fadeTo(
									0,
									this.settings.captionSettings
										.nonVisibleOpacity,
								);
						}
						// Adjust the positioning of overlay buttons so that it doesn't overlap the caption
						var imgCaptionHeight = $imgCaption.css('height');
						$entry
							.find(
								'.envira-gallery-position-overlay.envira-gallery-bottom-left',
							)
							.css('bottom', imgCaptionHeight);
						$entry
							.find(
								'.envira-gallery-position-overlay.envira-gallery-bottom-right',
							)
							.css('bottom', imgCaptionHeight);
						this.addCaptionEventsHandlers($entry);
					}
				} else {
					this.removeCaptionEventsHandlers($entry);
				}
			};

			return EnviraJustifiedGallery;
		}
	};
})(jQuery);
