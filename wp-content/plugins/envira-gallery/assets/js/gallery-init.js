import enviraLazy from './lib/enviraLazy.js';
import bnbOverlay from './lib/layout-modes/bnbOverlay.js';
import {instanceSelector} from './lib/instance-token.js';
import {enviraGalleryLightboxOptions} from './lightbox-options.js';

class Envira {
	/**
	 * Constructor function for Envira.
	 *
	 * @since 1.7.1
	 */
	constructor(id, data, images, lightbox, token) {
		const self = this;

		//Setup our Vars
		// Appended to every ID selector, so it matches the markup Envira printed and not an injected
		// element with the same ID placed earlier in the page (#5771).
		self.scope = instanceSelector(token || '');
		self.data = data;
		self.images = images;
		self.id = id;
		self.envirabox_config = lightbox;
		self.initImage = false;

		//Log if ENVIRA_DEBUG enabled
		self.log(self.id);

		//self init
		self.init();
	}

	/**
	 * Initizlize the proper scripts based on settings.
	 *
	 * @since 1.7.1
	 */
	init() {
		const self = this;
		const isLazyLoadingOn = self.get_config('lazy_loading');
		const layout = self.get_config('layout');

		switch (layout) {
			case 'automatic':
				self.justified();
				$(document).trigger('envira_gallery_api_justified', self.data);

				if (isLazyLoadingOn) {
					self.load_images();

					// Pagination specific lazy loading.
					$(document).on('envira_pagination_ajax_load_completed', () =>
						$('#envira-gallery-' + self.id + self.scope).on('jg.complete', event => {
							event.preventDefault();
							self.load_images();
						})
					);
				}
				break;

			case 'bnb':
				bnbOverlay.init();

				// Every other layout loads its images here; bnb used to skip it, so
				// enviraLazy was never scoped to the grid or to the overlay at all.
				if (isLazyLoadingOn) {
					self.load_images();
				}
				break;

			case 'mason':
				setTimeout(() => {
					self.enviratopes();
				}, 100);

				if (isLazyLoadingOn) {
					self.load_images();
					self.enviratopes();

					// Debounced: the raw scroll event fires dozens of times per
					// gesture, and each call re-enters enviratopes().
					$(window).on(
						'scroll.enviratope-' + self.id,
						self.debounce(function () {
							self.enviratopes();
						}, 150)
					);
				}
				break;

			case 'horizontal-carousel':
				// Swiper web component (swiper-container) self-initializes from HTML attributes; no JS init needed.
				if (isLazyLoadingOn) {
					self.load_images();
				}
				break;

			case 'horizontal-slideshow':
				if (isLazyLoadingOn) {
					self.load_images();
				}
				self.initHorizontalSlideshow();
				$(document).on('envira_pagination_ajax_load_completed', function (event) {
					if (String(event.id) === String(self.id)) {
						self.initHorizontalSlideshow();
					}
				});
				break;

			default:
				if (isLazyLoadingOn) {
					self.load_images();
				}
		}

		//Lightbox setup
		if (self.get_config('lightbox_enabled') || self.get_config('lightbox')) {
			self.lightbox();
		}

		if ((self.get_config('tags') ?? 0) && 'undefined' !== typeof EnviraTags) {
			// Pending enhancement. Call this function on envira_gallery_api_init event from enviraTags file.
			EnviraTags.init();
		}

		$(document).trigger('envira_gallery_api_init', self);
	}

	/**
	 * LazyLoading and nothing more.
	 *
	 * Avoid adding other features here.
	 *
	 * @since 1.7.1
	 */
	load_images() {
		const self = this;
		enviraLazy.run('#envira-gallery-' + self.id + self.scope);
	}

	/**
	 * Outputs the gallery init script in the footer.
	 *
	 * @since 1.7.1
	 */
	justified() {
		const self = this;

		const settings = {
			rowHeight: self.is_mobile()
				? this.get_config('mobile_justified_row_height')
				: this.get_config('justified_row_height'),
			maxRowHeight: -1,
			waitThumbnailsLoad: true,
			selector: '> div > div',
			lastRow: this.get_config('justified_last_row'),
			border: 0,
			margins: this.get_config('justified_margins')
		};

		if (self.get_config('animations_load')) {
			settings.cssAnimation = true;
		}

		$('#envira-gallery-' + self.id + self.scope).enviraJustifiedGallery(settings);

		$(document).trigger('envira_gallery_api_start_justified', self);
	}

	justified_norewind() {
		$('#envira-gallery-' + self.id + self.scope).enviraJustifiedGallery('norewind');
	}

	/**
	 * Initialize the horizontal slideshow layout with SwiperJS web component.
	 *
	 * @since 1.10.5
	 */
	initHorizontalSlideshow() {
		const self = this;
		const swiperEl = document.querySelector('#envira-gallery-' + self.id + self.scope);

		if (!swiperEl) {
			// No element for this id (e.g. #5567), so nothing will release its wrapper.
			// Sweep once: show every slideshow that still has not initialized.
			if (!window.enviraSlideshowSweepScheduled) {
				window.enviraSlideshowSweepScheduled = true;
				setTimeout(function () {
					document
						.querySelectorAll('.envira-layout-horizontal-slideshow:not(.envira-slideshow-ready)')
						.forEach(function (wrapEl) {
							const stageEl = wrapEl.querySelector('swiper-container');
							if (!stageEl || !stageEl.swiper) {
								wrapEl.classList.add('envira-slideshow-ready');
								$(wrapEl).find('.envira-loader').fadeOut();
							}
						});
				}, 5000);
			}
			return;
		}

		const setupSwiper = function () {
			const wrapId = '#envira-gallery-wrap-' + self.id + self.scope;
			const gallerySelector = '#envira-gallery-' + self.id + self.scope;
			const thumbButtons = Array.from(
				document.querySelectorAll(wrapId + ' .envira-slideshow-thumbnail')
			);

			const syncProofingThumbnailShells = () => {
				const wrap = document.querySelector(wrapId);
				if (!wrap || !wrap.querySelector('form.envira-proofing-form')) {
					return;
				}
				wrap.querySelectorAll('input.envira-proofing-select-image').forEach(input => {
					const match = input.id && input.id.match(/^envira_proofing_images_(.+)$/);
					if (!match) {
						return;
					}
					const shell = wrap.querySelector(
						'.envira-slideshow-thumbnail-shell[data-envira-item-id="' + match[1] + '"]'
					);
					if (!shell) {
						return;
					}
					const sync = () => {
						shell.classList.toggle('envira-proofing-selected', input.checked);
					};
					sync();
					input.addEventListener('change', sync);
				});
			};
			const loadVisibleSlides = () => {
				window.requestAnimationFrame(() => {
					enviraLazy.run(gallerySelector);
				});
			};
			const captionDisplay = document.querySelector(wrapId + ' .envira-slideshow-caption-display');
			const updateActiveSlide = activeIndex => {
				if (captionDisplay) {
					const slides = Array.from(document.querySelectorAll(wrapId + ' swiper-slide'));
					const activeSlide = slides[activeIndex];
					const captionEl = activeSlide
						? activeSlide.querySelector('.envira-gallery-captioned-data')
						: null;
					const captionHTML = captionEl ? captionEl.innerHTML.trim() : '';
					captionDisplay.innerHTML = captionHTML;
					captionDisplay.style.display = captionHTML ? 'block' : 'none';
				}

				thumbButtons.forEach((button, index) => {
					const isActive = index === activeIndex;
					button.classList.toggle('is-active', isActive);
					button.setAttribute('aria-selected', isActive ? 'true' : 'false');
					button.setAttribute('tabindex', isActive ? '0' : '-1');
				});

				loadVisibleSlides();
			};

			const swiperParams = {
				slidesPerView: 1,
				centeredSlides: false,
				spaceBetween: 0,
				grabCursor: false,
				keyboard: {enabled: true},
				lazyPreloadPrevNext: 1,
				observer: true,
				observeParents: true,
				autoHeight: true,
				navigation: {
					nextEl: wrapId + ' .envira-slideshow-next',
					prevEl: wrapId + ' .envira-slideshow-prev'
				},
				on: {
					slideChange: function () {
						updateActiveSlide(this.activeIndex);
					},
					slideChangeTransitionEnd: function () {
						loadVisibleSlides();
					},
					init: function () {
						updateActiveSlide(this.activeIndex);
						$(wrapId).find('.envira-loader').fadeOut();
					}
				}
			};

			Object.assign(swiperEl, swiperParams);
			// Release the pre-init single-slide CSS so Swiper measures every slide.
			const wrapEl = document.querySelector(wrapId);
			if (wrapEl) {
				wrapEl.classList.add('envira-slideshow-ready');
			}
			swiperEl.initialize();

			thumbButtons.forEach((button, index) => {
				button.addEventListener('click', () => {
					if (swiperEl.swiper) {
						swiperEl.swiper.slideTo(index);
					}
				});
				button.addEventListener('keydown', event => {
					if (event.key === 'Enter' || event.key === ' ') {
						event.preventDefault();
						if (swiperEl.swiper) {
							swiperEl.swiper.slideTo(index);
						}
					}
				});
			});

			syncProofingThumbnailShells();

			$(document).trigger('envira_gallery_api_horizontal_slideshow', [self, swiperEl]);
		};

		// If Swiper never initializes (bundle blocked or failed), drop the pre-init
		// single-slide CSS and the loader so every slide is still shown, as before.
		let isSetUp = false;
		const releasePreInit = function () {
			if (isSetUp) {
				return;
			}
			const wrapEl = document.querySelector('#envira-gallery-wrap-' + self.id + self.scope);
			if (wrapEl) {
				wrapEl.classList.add('envira-slideshow-ready');
			}
			$('#envira-gallery-wrap-' + self.id + self.scope)
				.find('.envira-loader')
				.fadeOut();
		};
		const runSetup = function () {
			isSetUp = true;
			setupSwiper();
		};

		if (typeof swiperEl.initialize === 'function') {
			runSetup();
		} else if (typeof customElements !== 'undefined') {
			const fallbackTimer = setTimeout(releasePreInit, 5000);
			customElements.whenDefined('swiper-container').then(() => {
				clearTimeout(fallbackTimer);
				if (typeof swiperEl.initialize === 'function') {
					runSetup();
				} else {
					releasePreInit();
				}
			});
		} else {
			releasePreInit();
		}
	}

	/**
	 * Outputs the gallery init script in the footer.
	 *
	 * @since 1.7.1
	 */
	enviratopes() {
		var self = this;
		var $gallery = $('#envira-gallery-' + self.id + self.scope);

		if (!$gallery.length) {
			return;
		}

		// Already initialized: re-lay out in place. This branch is re-entered on
		// every (debounced) scroll event by the lazy-loading path, so it has to
		// stay cheap — a destroy + re-init here strips every item's inline
		// position and visibly rebuilds the grid.
		if ($gallery.data('enviratope')) {
			self.enviratope_layout($gallery);
			return;
		}

		var envira_isotopes_config = {
			itemSelector: '.envira-gallery-item',
			masonry: {
				columnWidth: '.envira-gallery-item'
			}
		};
		$(document).trigger('envira_gallery_api_enviratope_config', [self]);

		// Initialize synchronously. Addons (Tags, Search, Pagination, Proofing)
		// call enviratope() *methods* immediately after triggering `envira_load`,
		// and those calls are silent no-ops if no instance exists yet.
		$gallery.enviratope(envira_isotopes_config);
		$(document).trigger('envira_gallery_api_enviratope', [self]);

		// Page builders (WPBakery, Elementor, ...) can still be resolving column
		// widths after DOM-ready, so the width measured at init time may be 0 or
		// stale, which leaves the thumbnails stacked at the top-left. Re-measure
		// once the images have loaded, again on the next frame, and whenever the
		// container width actually changes.
		//
		// `layout` is used rather than a re-init because re-initializing from
		// inside enviraImagesLoaded() previously caused an infinite loop
		// (see 2fbf5d815).
		$gallery.enviraImagesLoaded().always(function () {
			self.enviratope_layout($gallery);

			window.requestAnimationFrame(function () {
				self.enviratope_layout($gallery);
			});
		});

		self.watch_enviratope_width($gallery);
	}

	/**
	 * Re-lays out an already initialized Isotope (enviratope) container.
	 *
	 * No-ops when there is no instance, so callers never hit bridget's
	 * "not initialized. Cannot call methods" console error.
	 *
	 * @since 1.16.1
	 *
	 * @param {Object} $gallery jQuery-wrapped gallery container.
	 */
	enviratope_layout($gallery) {
		if (!$gallery || !$gallery.length || !$gallery.data('enviratope')) {
			return;
		}

		$gallery.enviratope('layout');
	}

	/**
	 * Watches a Mason container for width changes and re-lays out Isotope when
	 * one lands.
	 *
	 * Page builders resolve column widths asynchronously, so the width Isotope
	 * measured at init time can be wrong. Only *width* changes are acted on:
	 * Isotope's own layout changes the container height, so reacting to height
	 * would feed back into itself.
	 *
	 * @since 1.16.1
	 *
	 * @param {Object} $gallery jQuery-wrapped gallery container.
	 */
	watch_enviratope_width($gallery) {
		const self = this;
		const element = $gallery.get(0);

		if (!element || $gallery.data('enviratope-width-watched')) {
			return;
		}

		$gallery.data('enviratope-width-watched', true);

		let last_width = Math.round($gallery.width());

		const relayout_on_width_change = function () {
			const width = Math.round($gallery.width());

			if (width === last_width) {
				return;
			}

			last_width = width;
			self.enviratope_layout($gallery);
		};

		if ('undefined' !== typeof window.ResizeObserver) {
			const observer = new window.ResizeObserver(function () {
				window.requestAnimationFrame(relayout_on_width_change);
			});

			observer.observe(element);
			$gallery.data('enviratope-width-observer', observer);

			return;
		}

		// Fallback for browsers without ResizeObserver.
		$(window).on('resize.enviratope-' + self.id, self.debounce(relayout_on_width_change, 150));
	}

	/**
	 * Returns a debounced wrapper around a callback.
	 *
	 * @since 1.16.1
	 *
	 * @param {Function} callback Callback to debounce.
	 * @param {number}   wait     Quiet period in milliseconds.
	 * @return {Function} Debounced callback.
	 */
	debounce(callback, wait) {
		let timeout = null;

		return function () {
			const context = this;
			const args = arguments;

			window.clearTimeout(timeout);

			timeout = window.setTimeout(function () {
				callback.apply(context, args);
			}, wait);
		};
	}

	/**
	 * Outputs the gallery init script in the footer.
	 *
	 * @since 1.7.1
	 */
	lightbox() {
		var self = this,
			lightbox_images = [];

		// Built in lightbox-options.js, shared with [envira-link] and Albums (#4725).
		self.lightbox_options = enviraGalleryLightboxOptions(
			self,
			'#envira-gallery-wrap-' + self.id + self.scope + ' [data-envirabox="' + self.id + '"]'
		);

		// Load from json object if load all images is ture
		if (self.get_lightbox_config('load_all')) {
			var the_images = self.images;

			if (typeof the_images !== 'object') {
				// this will cause a JS error
				return;
			}

			$.each(the_images, function (i) {
				if (this.video !== undefined && this.video.embed_url !== undefined) {
					// if this is a video, then the lightbox needs the embed url and not an image
					this.src = this.video.embed_url;
				}
				lightbox_images.push(this);
			});
		} else {
			var newIndex = 0;
			let $images = $(
				'#envira-gallery-wrap-' + self.id + self.scope + ' .envira-gallery-' + self.id
			);
			$.each($images, function (i) {
				lightbox_images.push(this);
			});
		}
		// Re-init (e.g. after a Pagination "Load more") binds again; drop the handler from
		// the previous init first, or its stale lightbox_images list wins on the older links.
		$('#envira-gallery-wrap-' + self.id + self.scope + ' .envira-gallery-link')
			.off('click.enviraLightbox')
			.on('click.enviraLightbox', function (e) {
				e.preventDefault();
				e.stopImmediatePropagation();

				var index = $(this).find('img').data('envira-index'),
					src = $(this).find('img').attr('src'),
					found = false;

				// Override index if sorting is random or pagination is on
				if (
					(parseInt(self.get_config('pagination')) === 1 && parseInt(index) === 0) ||
					self.get_config('sort_order') === '1'
				) {
					Object.entries(lightbox_images).forEach(entry => {
						const [key, value] = entry;
						// src might need encodeURI for foreign characters? related: #3487
						if (
							$(value).prop('data-envira-item-src') === src ||
							$(value).find('img').prop('src') === src
						) {
							index = key;
							found = true;
						}
					});

					if (found !== true) {
						Object.entries(lightbox_images).forEach(entry => {
							const [key, value] = entry;
							if (
								value === $(this).attr('href') ||
								value.src === $(this).find('img').data('envira-item-src')
							) {
								index = key;
								found = true;
							}
						});
					}
				}
				$.envirabox.open(lightbox_images, self.lightbox_options, index);
			});

		$(document).trigger('envirabox_lightbox_api', self);
	}

	/**
	 * Get a config option based off of a key.
	 *
	 * @since 1.7.1
	 */
	get_config(key) {
		return this.data[key];
	}

	/**
	 * Helper method to get config by key.
	 *
	 * @since 1.7.1
	 */
	get_lightbox_config(key) {
		return this.envirabox_config[key];
	}

	/**
	 * Helper method to get image from id
	 *
	 * @since 1.7.1
	 */
	get_image(id) {
		return this.images[id];
	}

	is_mobile() {
		return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
			navigator.userAgent
		);
	}

	/**
	 * Helper method for logging if ENVIRA_DEBUG is true.
	 *
	 * @since 1.7.1
	 */
	log(log = '') {
		if (!(envira_gallery?.debug ?? false)) {
			return;
		}
		console.trace(log);
	}
}

export default Envira;
