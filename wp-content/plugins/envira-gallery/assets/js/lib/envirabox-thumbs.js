// ==========================================================================
//
// Thumbs
// Displays thumbnails in a grid
//
// ==========================================================================
(function (document, $) {
	'use strict';

	const EnviraboxThumbs = function (instance) {
		this.instance = instance;
		this.init();
	};

	// Attribute-safe text for the thumbnail markup built as a string below.
	function escapeAttr(text) {
		return String(text)
			.replace(/&/g, '&amp;')
			.replace(/"/g, '&quot;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;');
	}

	$.extend(EnviraboxThumbs.prototype, {
		$button: null,
		$grid: null,
		$list: null,
		isVisible: false,
		objects: null,

		init: function () {
			var self = this,
				handled = false,
				first = self.instance.group[0],
				second = self.instance.group[1];

			self.$button = self.instance.$refs.toolbar.find(
				'[data-envirabox-thumbs]',
			);

			if (
				self.instance.group.length > 1 &&
				self.instance.group[self.instance.currIndex].opts.thumbs &&
				(first.type == 'image' ||
					first.opts.thumb ||
					first.opts.$thumb) &&
				(second.type == 'image' ||
					second.opts.thumb ||
					second.opts.$thumb)
			) {
				self.$button.on('touchstart click', function (e) {
					e.stopImmediatePropagation();

					if (e.type == 'touchend') {
						handled = true;
						self.toggle();
					} else if (e.type == 'click' && !handled) {
						self.toggle();
					} else {
						handled = false;
					}
				});

				self.isActive = true;
			} else {
				self.$button.hide();

				self.isActive = false;
			}
		},

		create: function () {
			var self = this,
				instance = self.instance,
				options = instance.opts.thumbs,
				list,
				src,
				$the_height,
				thumbnail_play_icon,
				$row;

			self.$grid = $(
				'<div class="envirabox-thumbs envirabox-thumbs-' +
					options.position +
					'"></div>',
			).appendTo(instance.$refs.container);
			var defaultHeight =
				instance.opts.lightbox_theme === 'classical_dark' ||
				instance.opts.lightbox_theme === 'classical_light'
					? 52
					: 50;
			$row =
				options.rowHeight === 'auto'
					? defaultHeight
					: options.rowHeight;

			// The strip is a named tab list that picks the slide (#5753), the WAI-ARIA "carousel
			// with tabs for slide control" pattern. tablist / tab are roles a <ul> / <li> may take
			// (button is not allowed on <li>), so the markup and every theme's li > img CSS stay.
			list =
				'<ul role="tablist" aria-label="' +
				escapeAttr(instance.translate(instance, '{{THUMBS}}')) +
				'"' +
				(false === $row ? '' : ' style="height:' + $row + 'px"') +
				'>';

			$.each(instance.group, function (i, item) {
				src =
					item.opts.thumb ||
					(item.opts.$thumb ? item.opts.$thumb.attr('src') : null);
				thumbnail_play_icon = item.opts.videoPlayIcon
					? item.opts.videoPlayIcon
					: false;

				if (!src && item.type === 'image') {
					src = item.src;
				}

				if (src && src.length) {
					var contentProvider =
						item.contentProvider !== undefined
							? item.contentProvider
							: 'none';
					// The focusable <li> is a named tab (#5753): "Photo 3 of 12: <alt>". The
					// <img> inside is then decorative (alt=""), so the name is not read twice.
					list +=
						'<li data-index="' +
						i +
						'" role="tab" aria-selected="false" aria-label="' +
						escapeAttr(
							instance.slideLabel(i, $.envirabox.getSlideAlt(item)),
						) +
						'" tabindex="-1" class="envirabox-thumbs-loading envirabox-thumb-content-provider-' +
						contentProvider +
						' envirabox-thumb-type-' +
						item.type +
						'"><img class="envirabox-thumb-image-' +
						item.type +
						' envirabox-thumb-content-provider-' +
						contentProvider +
						'" alt="" data-src="' +
						src +
						'" />';
					if (
						thumbnail_play_icon &&
						(item.type == 'video' ||
							item.type == 'genericDiv' ||
							contentProvider == 'youtube' ||
							contentProvider == 'vimeo' ||
							contentProvider == 'instagram' ||
							contentProvider == 'twitch' ||
							contentProvider == 'dailymotion' ||
							contentProvider == 'metacafe' ||
							contentProvider == 'wistia' ||
							contentProvider == 'videopress') ||
							contentProvider == 'tiktok'
					) {
						list +=
							'<div class="envira-video-play-icon">Play</div>';
					}
					list += '</li>';
				}
			});

			list += '</ul>';

			this.$list = $(list)
				.appendTo(this.$grid)
				.on('click touchstart', 'li', function () {
					instance.jumpTo($(this).data('index'));
				})
				// Enter / Space on the focused thumbnail, the keyboard equivalent of the click above.
				.on('keydown', 'li', function (e) {
					var keycode = e.keyCode || e.which;

					if (keycode === 13 || keycode === 32) {
						e.preventDefault();
						instance.jumpTo($(this).data('index'));
					}
				});

			this.$list
				.find('img')
				.one('load', function () {
					var $parent = $(this)
							.parent()
							.removeClass('envirabox-thumbs-loading'),
						thumbWidth = $(this).outerWidth(),
						thumbHeight = $(this).outerHeight(),
						width,
						height,
						widthRatio,
						heightRatio;

					width = this.naturalWidth || this.width;
					height = this.naturalHeight || this.height;

					// Calculate thumbnail width/height and center it
					widthRatio = width / thumbWidth;
					heightRatio = height / thumbHeight;

					if (widthRatio >= 1 && heightRatio >= 1) {
						if (widthRatio > heightRatio) {
							width = width / heightRatio;
							height = thumbHeight;
						} else {
							width = thumbWidth;
							height = height / widthRatio;
						}
					}

					$(this)
						.css({
							width: 'auto',
							height: Math.floor(height),
							'margin-top': Math.min(
								0,
								Math.floor(thumbHeight * 0.3 - height * 0.3),
							),
							'margin-left': Math.min(
								0,
								Math.floor(thumbWidth * 0.5 - width * 0.5),
							),
						})
						.show();
				})

				.each(function () {
					this.src = $(this).data('src');
				});
		},

		// Roving tabindex (#5721): the strip is one tab stop. Only the active thumbnail is
		// reachable with Tab; the arrow keys move the active slide (core keydown handler),
		// and this follows it. The active thumbnail is the selected tab (#5753).
		focus: function () {
			if (this.instance.current) {
				this.$list
					.children()
					.removeClass('envirabox-thumbs-active')
					.attr({ tabindex: '-1', 'aria-selected': 'false' })
					.filter(
						'[data-index="' + this.instance.current.index + '"]',
					)
					.addClass('envirabox-thumbs-active')
					.attr({ tabindex: '0', 'aria-selected': 'true' })
					.focus();
			}
		},

		close: function () {
			this.$grid.hide();
		},

		update: function () {
			this.instance.$refs.container.toggleClass(
				'envirabox-show-thumbs',
				this.isVisible,
			);

			if (this.isVisible) {
				if (!this.$grid) {
					this.create();
				}

				this.instance.trigger('onThumbsShow');

				this.focus();
			} else if (this.$grid) {
				this.instance.trigger('onThumbsHide');
			}

			this.syncOffset();

			// Update content position
			this.instance.update();
		},

		// The legacy themes' bottom toolbar sits at 10% of the window, so a bottom strip taller
		// than that covered its buttons (#5186). Publish how far the strip reaches up from the
		// container's bottom edge; envirabox.scss keeps the toolbar above it. Where the strip is
		// drawn decides, not the setting: the Base theme draws a "top" strip at the bottom too,
		// except under the admin bar.
		syncOffset: function () {
			var container = this.instance.$refs.container[0],
				grid = this.$grid && this.$grid[0],
				height,
				offset = 0;

			if (!container) {
				return;
			}

			if (this.isVisible && grid && grid.offsetParent) {
				height = grid.offsetParent.clientHeight;

				if (grid.offsetTop >= height / 2) {
					offset = height - grid.offsetTop;
				}
			}

			if (offset > 0) {
				container.style.setProperty(
					'--envirabox-thumbs-offset',
					offset + 'px',
				);
			} else {
				container.style.removeProperty('--envirabox-thumbs-offset');
			}
		},

		hide: function () {
			this.isVisible = false;
			this.update();
		},

		show: function () {
			this.isVisible = true;
			this.update();
		},

		toggle: function () {
			this.isVisible = !this.isVisible;
			this.update();
		},
	});

	$(document).on({
		'onInit.eb': function (e, instance) {
			if (instance && !instance.Thumbs) {
				instance.Thumbs = new EnviraboxThumbs(instance);
			}
		},

		'beforeShow.eb': function (e, instance, item, firstRun) {
			const Thumbs = instance && instance.Thumbs;

			if (!Thumbs || !Thumbs.isActive) {
				return;
			}

			if (item.modal) {
				Thumbs.$button.hide();

				Thumbs.hide();

				return;
			}

			if (firstRun && item.opts.thumbs.autoStart === true) {
				Thumbs.show();
			}

			if (Thumbs.isVisible) {
				Thumbs.focus();
			}
		},

		'afterKeydown.eb': function (e, instance, current, keypress, keycode) {
			var Thumbs = instance && instance.Thumbs;

			// "G"
			if (Thumbs && Thumbs.isActive && keycode === 71) {
				keypress.preventDefault();

				Thumbs.toggle();
			}

			// Home / End: first / last slide while the strip is showing. Left / Right already
			// move one slide (core handler), and focus() above follows the active thumbnail.
			if (
				Thumbs &&
				Thumbs.isActive &&
				Thumbs.isVisible &&
				(keycode === 36 || keycode === 35)
			) {
				keypress.preventDefault();

				instance.jumpTo(keycode === 36 ? 0 : instance.group.length - 1);
			}
		},

		'beforeClose.eb': function (e, instance) {
			const Thumbs = instance && instance.Thumbs;

			if (
				Thumbs &&
				Thumbs.isVisible &&
				instance.opts.thumbs.hideOnClose !== false
			) {
				Thumbs.close();
			}
		},
	});
})(document, window.jQuery);
