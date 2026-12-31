/**
 * Lightbox (envirabox) options shared by every Envira lightbox (#4725).
 *
 * Galleries (gallery-init.js), [envira-link] (gallery-link.js) and Albums (albums-init.js) used to
 * build this object three times, by hand, and a fix made to one copy kept missing the others (#4065).
 * The options they build the same way live here; each caller adds only the keys where it differs.
 *
 * `instance` is the caller (Envira, Envira_Link or Envira_Album). It needs `id`, `get_config()`,
 * `get_lightbox_config()` and `is_mobile()`, and it is what the envirabox_api_* events pass on.
 *
 * Albums is a separate plugin, but its bundle is built from this file at build time, so it never
 * depends on the version of core installed next to it.
 */

// Whether to hide the lightbox caption box for the current slide (#5059). Legacy themes
// draw the title and caption together in one box inside the slide, so in "title +
// caption" mode that box is hidden only when it holds no text at all: an image with a
// title and no caption keeps its title. Every other case keeps the caption-only rule,
// which also hides a stale caption bar in the other themes.
function enviraHideLightboxCaption(instance, current) {
	const mode = instance.opts.capTitleShow;

	if (mode !== 'caption' && mode !== 'title_caption') {
		return false;
	}

	if (mode === 'title_caption' && instance.opts.insideCap === true) {
		return (
			$('.envirabox-slide--current .envirabox-caption-wrap .envirabox-caption').text().trim() === ''
		);
	}

	return current.caption === '';
}

/**
 * Options every Envira lightbox builds the same way: galleries, [envira-link] and albums.
 *
 * @since 1.20.0
 *
 * @param {Object} self     Caller instance (Envira, Envira_Link or Envira_Album).
 * @param {string} selector envirabox `selector` option.
 * @return {Object} envirabox options.
 */
function enviraBaseLightboxOptions(self, selector) {
	const thumbs_hide_on_open = self.get_config('thumbnails_hide')
			? self.get_config('thumbnails_hide')
			: true,
		thumbs_rowHeight = self.is_mobile()
			? self.get_config('mobile_thumbnails_height')
			: self.get_config('thumbnails_height'),
		slideshow = self.get_config('slideshow')
			? {
					autoStart: self.get_config('autoplay'),
					speed: self.get_config('ss_speed')
				}
			: false,
		fullscreen =
			self.get_config('fullscreen') && self.get_config('open_fullscreen')
				? {autoStart: true}
				: true,
		animationEffect =
			self.get_config('lightbox_open_close_effect') === 'zomm-in-out'
				? 'zoom-in-out'
				: self.get_config('lightbox_open_close_effect'),
		transitionEffect =
			self.get_config('effect') === 'zomm-in-out' ? 'zoom' : self.get_config('effect');

	let thumbs = self.get_config('thumbnails')
		? {
				autoStart: thumbs_hide_on_open,
				hideOnClose: true,
				position: self.get_lightbox_config('thumbs_position'),
				rowHeight: 'side' === self.get_lightbox_config('thumbs_position') ? false : thumbs_rowHeight
			}
		: false;

	// Mobile override: no thumbnails strip unless mobile thumbnails are on.
	if (self.is_mobile() && self.get_config('mobile_thumbnails') !== 1) {
		thumbs = false;
	}

	return {
		selector: selector,
		loop: self.get_config('loop'), // Enable infinite gallery navigation
		margin: self.get_lightbox_config('margins'), // Space around image, ignored if zoomed-in or viewport width is smaller than 800px
		gutter: self.get_lightbox_config('gutter'), // Horizontal space between slides
		keyboard: self.get_config('keyboard'), // Enable keyboard navigation
		arrows: self.get_lightbox_config('arrows'), // Should display navigation arrows at the screen edges
		arrow_position: self.get_lightbox_config('arrow_position'),
		infobar: self.get_lightbox_config('infobar'), // Should display infobar (counter and arrows at the top)
		toolbar: self.get_lightbox_config('toolbar'), // Should display toolbar (buttons at the top)
		idleTime: self.get_lightbox_config('idle_time') ? self.get_lightbox_config('idle_time') : false, // by default there shouldn't be any, otherwise value is in seconds
		smallBtn: self.get_lightbox_config('show_smallbtn'),
		protect: false, // Disable right-click and use simple image protection for images
		image: {preload: false},
		animationEffect: animationEffect,
		btnTpl: {
			smallBtn: self.get_lightbox_config('small_btn_template')
		},
		zoomOpacity: 'auto',
		transitionEffect: transitionEffect, // Transition effect between slides
		baseTpl: self.get_lightbox_config('base_template'), // Base template for layout
		spinnerTpl: '<div class="envirabox-loading"></div>', // Loading indicator template
		errorTpl: self.get_lightbox_config('error_template'), // Error message template
		fullScreen: self.get_config('fullscreen') ? fullscreen : false,
		hash: false,
		insideCap: self.get_lightbox_config('inner_caption'),
		capPosition: self.get_lightbox_config('caption_position'),
		media: {
			youtube: {
				params: {
					autoplay: 0
				}
			}
		},
		slideShow: slideshow,
		thumbs: thumbs,
		// Clicked on the content: zoom to the natural size (#5800), unless the
		// Zoom addon or the click-zoom filter says no. See $.envirabox.zoomClickContent.
		clickContent: $.envirabox.zoomClickContent(key => self.get_config(key)), // clicked on the image itself
		clickSlide: self.get_lightbox_config('click_slide')
			? self.get_lightbox_config('click_slide')
			: 'close', // clicked on the slide
		clickOutside: self.get_lightbox_config('click_outside')
			? self.get_lightbox_config('click_outside')
			: 'toggleControls', // clicked on the background (backdrop) element

		// Same as previous two, but for double click
		dblclickContent: false,
		dblclickSlide: false,
		dblclickOutside: false,

		// Callbacks
		//==========
		beforeLoad: function (instance, current) {
			$(document).trigger('envirabox_api_before_load', [self, instance, current]);
		},

		afterLoad: function (instance, current) {
			$(document).trigger('envirabox_api_after_load', [self, instance, current]);
		},

		beforeClose: function (instance, current) {
			$(document).trigger('envirabox_api_before_close', [self, instance, current]);
		},
		afterClose: function (instance, current) {
			$(document).trigger('envirabox_api_after_close', [self, instance, current]);
		},

		onActivate: function (instance, current) {
			$(document).trigger('envirabox_api_on_activate', [self, instance, current]);
		},
		onDeactivate: function (instance, current) {
			$(document).trigger('envirabox_api_on_deactivate', [self, instance, current]);
		}
	};
}

/**
 * Options of a gallery lightbox: galleries and [envira-link] (same gallery settings).
 *
 * @since 1.20.0
 *
 * @param {Object} self     Caller instance (Envira or Envira_Link).
 * @param {string} selector envirabox `selector` option.
 * @return {Object} envirabox options.
 */
function enviraGalleryLightboxOptions(self, selector) {
	const options = enviraBaseLightboxOptions(self, selector),
		touch_general = self.get_config('mobile_touchwipe_close')
			? {vertical: true, momentum: true}
			: {vertical: false, momentum: false},
		animationDuration = self.get_lightbox_config('animation_duration')
			? self.get_lightbox_config('animation_duration')
			: 300,
		// A gallery that sets transition_duration (envira_gallery_get_config filter) keeps it.
		// Without one, Fade runs as long as open/close: it only animates opacity, and at the
		// 200ms default the fade between images was over before it was visible (#5368).
		transitionDuration = self.get_lightbox_config('transition_duration')
			? self.get_lightbox_config('transition_duration')
			: 'fade' === options.transitionEffect
				? animationDuration
				: 200,
		no_cap_title_show_lightbox_themes = [
			'classical_dark',
			'classical_light',
			'infinity_dark',
			'infinity_light'
		];

	// Overlay divs found on the first show of a Base-theme lightbox, re-added on every show.
	let overlay_divs = '';

	return Object.assign(options, {
		animationDuration: animationDuration, // Duration in ms for open/close animation
		transitionDuration: transitionDuration, // Duration in ms for transition animation
		touch: touch_general, // Set `touch: false` to disable dragging/swiping
		capTitleShow:
			self.get_config('lightbox_title_caption') &&
			self.get_config('lightbox_title_caption') !== 'none' &&
			self.get_config('lightbox_title_caption') !== '0' &&
			false === no_cap_title_show_lightbox_themes.includes(self.get_config('lightbox_theme'))
				? self.get_config('lightbox_title_caption')
				: false,
		wheel: self.get_config('mousewheel') !== false,
		lightbox_theme: self.get_config('lightbox_theme'),
		mobile: {
			clickContent: function () {
				return self.get_lightbox_config('click_content')
					? self.get_lightbox_config('click_content')
					: 'toggleControls';
			},
			clickSlide: function () {
				return self.get_lightbox_config('click_slide')
					? self.get_lightbox_config('click_slide')
					: 'close'; // clicked on the slide
			},
			dblclickContent: false,
			dblclickSlide: false
		},

		// Video settings
		videoPlayPause: !!self.get_config('videos_playpause'),
		videoProgressBar: !!self.get_config('videos_progress'),
		videoPlaybackTime: !!self.get_config('videos_current'),
		videoVideoLength: !!self.get_config('videos_duration'),
		videoVolumeControls: !!self.get_config('videos_volume'),
		videoControlBar: !!self.get_config('videos_controls'),
		videoFullscreen: !!self.get_config('videos_fullscreen'),
		videoDownload: !!self.get_config('videos_download'),
		videoPlayIcon: !!self.get_config('videos_play_icon_thumbnails'),
		videoAutoPlay: !!self.get_config('videos_autoplay'),

		// Callbacks
		//==========
		onInit: function (instance, current) {
			self.initImage = true;

			$(document).trigger('envirabox_api_on_init', [self, instance, current]);
		},

		beforeShow: function (instance, current) {
			if (
				self.data.lightbox_theme === 'base' &&
				overlay_divs === '' &&
				$('.envirabox-position-overlay').length > 0
			) {
				overlay_divs = $('.envirabox-position-overlay');
			}

			self.initImage = false;

			if (self.get_config('loop') === 0 && instance.currIndex === 0) {
				// hide the back navigation arrow
				$('.envirabox-slide--current a.envirabox-prev').hide();
			} else {
				$('.envirabox-slide--current a.envirabox-prev').show();
			}

			if (
				self.get_config('loop') === 0 &&
				instance.currIndex === Object.keys(instance.group).length - 1
			) {
				// hide the next navigation arrow
				$('.envirabox-slide--current a.envirabox-next').hide();
			} else {
				$('.envirabox-slide--current a.envirabox-next').show();
			}

			$(document).trigger('envirabox_api_before_show', [self, instance, current]);
		},

		afterShow: function (instance, current) {
			/* this changes the classes for a visible box */

			$('.envirabox-thumbs ul').find('li').removeClass('focused');
			$('.envirabox-thumbs ul').find('li.envirabox-thumbs-active').focus().addClass('focused');

			// Runs on every show: the old `prepend` guard was a fresh `var` each call, so it never skipped.
			$('.envirabox-position-overlay').each(function () {
				$(this).prependTo(current.$content);
			});

			if (self.get_config('loop') === 0 && instance.currIndex === 0) {
				// hide the back navigation arrow
				$('.envirabox-outer a.envirabox-prev').hide();
			} else {
				$('.envirabox-outer a.envirabox-prev').show();
			}

			if (
				self.get_config('loop') === 0 &&
				instance.currIndex === Object.keys(instance.group).length - 1
			) {
				// hide the next navigation arrow
				$('.envirabox-outer a.envirabox-next').hide();
			} else {
				$('.envirabox-outer a.envirabox-next').show();
			}

			/* support older galleries or if someone overrides the keyboard configuration via a filter, etc. */

			if (self.get_config('keyboard') !== undefined && self.get_config('keyboard') === 0) {
				$(window).keypress(function (event) {
					if ([32, 37, 38, 39, 40].indexOf(event.keyCode) > -1) {
						event.preventDefault();
					}
				});
			}

			/* legacy theme we hide certain elements initially to prevent user seeing them for a second in the upper left until the CSS fully loads */

			$('.envirabox-slide--current .envirabox-title').css('visibility', 'visible');
			if (
				$('.envirabox-slide--current .envirabox-caption').length > 0 &&
				$('.envirabox-slide--current .envirabox-caption').html().length > 0
			) {
				$('.envirabox-slide--current .envirabox-caption').css('visibility', 'visible');
				$('.envirabox-slide--current .envirabox-caption-wrap').css('visibility', 'visible');
			} else {
				$('.envirabox-slide--current .envirabox-caption').css('visibility', 'hidden');
				$('.envirabox-slide--current .envirabox-caption-wrap').css('visibility', 'hidden');
			}

			$('.envirabox-navigation').show();
			$('.envirabox-navigation-inside').show();

			/* if there's overlay divs to show, show them (applies again only to legacy) */

			if (
				overlay_divs !== undefined &&
				overlay_divs !== '' &&
				$('.envirabox-slide--current .envirabox-image-wrap').length > 0
			) {
				$('.envirabox-image-wrap').prepend(overlay_divs);
			} else if (
				overlay_divs !== undefined &&
				overlay_divs !== '' &&
				$('.envirabox-slide--current .envirabox-content').length > 0
			) {
				$('.envirabox-content').prepend(overlay_divs);
			}

			$(document).trigger('envirabox_api_after_show', [self, instance, current]);

			/* double check caption */

			if (enviraHideLightboxCaption(instance, current)) {
				$('.envirabox-caption-wrap .envirabox-caption').css('visibility', 'hidden');
			} else {
				$('.envirabox-caption-wrap .envirabox-caption').css('visibility', 'visible');
			}
		}
	});
}

export {enviraBaseLightboxOptions, enviraGalleryLightboxOptions, enviraHideLightboxCaption};
