// require(), not import: this file is a CommonJS module (module.exports).
const {enviraGalleryLightboxOptions} = require('./lightbox-options.js');

class Envira_Link {
	constructor(data, images, lightbox, $element) {
		var self = this;

		// Setup our Vars
		self.data = data;
		self.images = images;
		self.id = this.get_config('gallery_id');
		self.envirabox_config = lightbox;
		self.$element = $element || null;

		// Log if ENVIRA_DEBUG enabled
		self.log(self.data);
		self.log(self.images);
		self.log(self.envirabox_config);
		self.log(self.id);

		self.init();
	}

	init() {
		var self = this;

		self.lightbox();
	}

	/**
	 * Outputs the gallery init script in the footer.
	 *
	 * @since 1.7.1
	 */
	lightbox() {
		var self = this,
			lightbox_images = [];

		// Built in lightbox-options.js, shared with galleries and Albums (#4725).
		self.lightbox_options = enviraGalleryLightboxOptions(
			self,
			'[data-envirabox="' + self.id + '"]'
		);
		// Kept from before the options were shared: a saved mousewheel of 0 turns the wheel off
		// here, while galleries only turn it off for `false`.
		self.lightbox_options.wheel = self.get_config('mousewheel') == false ? false : true;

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
			// Only items inside a gallery Envira printed in this request: injected links can copy the
			// class and their own data-* lightbox options (#5771).
			let $images = $('.envira-gallery-' + self.id).filter(function () {
				// window.EnviraInstance, not an import: this file is a CommonJS module (module.exports).
				return (
					!!window.EnviraInstance &&
					window.EnviraInstance.isTrustedInstance($(this).closest('.envira-gallery-wrap'))
				);
			});
			$.each($images, function (i) {
				lightbox_images.push(this);
			});
		}

		$(document).trigger('envirabox_options', self);

		var $link =
			self.$element && self.$element.length ? self.$element : $('#envira-links-' + self.id);

		$link.on('click', function (e) {
			e.preventDefault();
			e.stopImmediatePropagation();

			var $this = $(this),
				images = [],
				$envira_images = $this.data('gallery-images'),
				sorted_ids = $this.data('gallery-sort-ids'), // sort by sort ids, not by output of gallery-images, because retaining object key order between unserialisation and serialisation in JavaScript is never guaranteed.
				sorting_factor =
					sorted_ids !== undefined && self.data.gallery_sort == 'gallery' ? 'id' : 'image',
				sorting_factor_data =
					sorted_ids !== undefined && self.data.gallery_sort == 'gallery'
						? sorted_ids
						: $envira_images,
				active = $.envirabox.getInstance();
			// backup plan in case there isn't sorted_ids, we keep the lightbox_images even though this is probably not sorted
			if (sorted_ids !== undefined && sorted_ids != '') {
				lightbox_images = [];

				$.each(sorted_ids, function (i, val) {
					let element;
					// Check if video exists and has a valid embed_url
					if (sorting_factor_data[val].video && sorting_factor_data[val].video.embed_url) {
						element = document.createElement('a');
						element.href = sorting_factor_data[val].video.embed_url;
						element.dataset.title = sorting_factor_data[val].title;
						element.dataset.thumb = sorting_factor_data[val].thumb;
						element.dataset.video_type = sorting_factor_data[val].video.type;
						element.dataset.video_id = sorting_factor_data[val].video.video_id;
					}

					// Use the created element for video or fallback to image data
					let videoOrImage = element ? element : sorting_factor_data[val];

					if (videoOrImage) {
						lightbox_images.push(videoOrImage);
					} else {
						console.error(`Invalid sorting factor data for val: ${val}`);
					}
				});
			}

			if (active) {
				return;
			}

			$.envirabox.open(lightbox_images, self.lightbox_options);
		});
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
		var self = this;

		return self.envirabox_config[key];
	}

	/**
	 * Helper method to get image from id
	 *
	 * @since 1.7.1
	 */
	get_image(id) {
		var self = this;

		return self.images[id];
	}
	is_mobile() {
		if (
			/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
		) {
			return true;
		}
		return false;
	}
	/**
	 * Helper method for logging if ENVIRA_DEBUG is true.
	 *
	 * @since 1.7.1
	 */
	log(log) {
		// Bail if debug or log is not set.
		if (envira_gallery.debug == undefined || !envira_gallery.debug || log == undefined) {
			return;
		}
		console.log(log);
	}
}

module.exports = Envira_Link;
