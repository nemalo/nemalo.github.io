/**
 * Image Model
 */
var EnviraGalleryImage = Backbone.Model.extend({
	/**
	 * Defaults
	 * As we always populate this model with existing data, we
	 * leave these blank to just show how this model is structured.
	 */
	defaults: {
		id: '',
		title: '',
		caption: '',
		alt: '',
		link: ''
	}
});

/**
 * Images Collection
 * - Comprises of all images in an Envira Gallery
 * - Each image is represented by an EnviraGalleryImage Model
 */
var EnviraGalleryImages = new Backbone.Collection();

/**
 * Modal Window
 * - Used by most Envira Backbone views to display information e.g. bulk edit, edit single image etc.
 */
if (typeof EnviraGalleryModalWindow == 'undefined') {
	var EnviraGalleryModalWindow = new wp.media.view.Modal({
		controller: {
			trigger: function () {}
		}
	});
}

/**
 * View
 */
var EnviraGalleryEditView = wp.Backbone.View.extend({
	/**
	 * The Tag Name and Tag's Class(es)
	 */
	tagName: 'div',
	className: 'edit-attachment-frame mode-select hide-menu hide-router',

	/**
	 * Template
	 * - The template to load inside the above tagName element
	 */
	template: wp.template('envira-meta-editor'),

	/**
	 * Events
	 * - Functions to call when specific events occur
	 */
	events: {
		'click .edit-media-header .left': 'loadPreviousItem',
		'click .edit-media-header .right': 'loadNextItem',

		'keyup input': 'updateItem',
		'keyup textarea': 'updateItem',
		'change input': 'updateItem',
		'change textarea': 'updateItem',
		'blur textarea': 'updateItem',
		'change select': 'updateItem',

		'click .actions a.envira-gallery-meta-submit': 'saveItem',

		'keyup input#link-search': 'searchLinks',
		'click div.query-results li': 'insertLink',

		'click button.media-file': 'insertMediaFileLink',
		'click button.attachment-page': 'insertAttachmentPageLink'
	},

	/**
	 * Initialize
	 *
	 * @param object model   EnviraGalleryImage Backbone Model
	 */
	initialize: function (args) {
		// Define loading and loaded events, which update the UI with what's happening.
		this.on('loading', this.loading, this);
		this.on('loaded', this.loaded, this);

		// Set some flags
		this.is_loading = false;
		this.collection = args.collection;
		this.child_views = args.child_views;
		this.attachment_id = args.attachment_id;
		this.attachment_index = 0;
		this.search_timer = '';

		// Get the model from the collection
		var count = 0;
		this.collection.each(function (model) {
			// If this model's id matches the attachment id, this is the model we want
			if (model.get('id') == this.attachment_id) {
				this.model = model;
				this.attachment_index = count;
				return false;
			}
			// Increment the index count
			count++;
		}, this);
	},

	/**
	 * Render
	 * - Binds the model to the view, so we populate the view's fields and data
	 */
	render: function () {
		// Get HTML
		this.$el.html(this.template(this.model.attributes));
		// If any child views exist, render them now
		if (this.child_views.length > 0) {
			this.child_views.forEach(function (view) {
				// Init with model
				var child_view = new view({
					model: this.model
				});

				// Render view within our main view
				this.$el.find('div.envira-addons').append(child_view.render().el);
			}, this);
		}

		// Set caption
		this.$el.find('textarea[name=caption]').val(this.model.get('caption'));

		// Init QuickTags on the caption editor
		// Delay is required for the first load for some reason
		setTimeout(function () {
			quicktags({
				id: 'caption',
				buttons: 'strong,em,link,ul,ol,li,close'
			});
			QTags._buttonsInit();
		}, 500);

		// Init Link Searching
		wpLink.init;

		// Enable / disable the buttons depending on the index.
		// The class alone was only a style hook: the button still fired, so clicking past the last
		// image ran loadNextItem() into an empty slot (GH 5056). The disabled property stops the
		// click and tells assistive tech the button is unavailable.
		this.$el
			.find('button.left')
			.toggleClass('disabled', !this.hasPreviousItem())
			.prop('disabled', !this.hasPreviousItem());
		this.$el
			.find('button.right')
			.toggleClass('disabled', !this.hasNextItem())
			.prop('disabled', !this.hasNextItem());

		jQuery(document).trigger('enviraRenderMeta');

		// Return
		return this;
	},

	/**
	 * Renders an error using
	 * wp.media.view.EnviraGalleryError
	 */
	renderError: function (error) {
		// Define model
		var model = {};
		model.error = error;

		// Define view
		var view = new wp.media.view.EnviraGalleryError({
			model: model
		});

		// Return rendered view
		return view.render().el;
	},

	/**
	 * Tells the view we're loading by displaying a spinner
	 */
	loading: function () {
		// Set a flag so we know we're loading data
		this.is_loading = true;

		// Show the spinner
		this.$el.find('.spinner').css('visibility', 'visible');
	},

	/**
	 * Hides the loading spinner
	 */
	loaded: function (response) {
		// Set a flag so we know we're not loading anything now
		this.is_loading = false;

		// Hide the spinner
		this.$el.find('.spinner').css('visibility', 'hidden');

		// Display the error message, if it's provided
		if (typeof response !== 'undefined') {
			this.$el.find('div.media-toolbar').after(this.renderError(response));
		}
	},

	/**
	 * Whether there is an item before the current one
	 *
	 * @since 1.18.2
	 *
	 * @return bool
	 */
	hasPreviousItem: function () {
		return this.attachment_index > 0;
	},

	/**
	 * Whether there is an item after the current one
	 *
	 * @since 1.18.2
	 *
	 * @return bool
	 */
	hasNextItem: function () {
		return this.attachment_index < this.collection.length - 1;
	},

	/**
	 * Load the previous model in the collection
	 */
	loadPreviousItem: function (event) {
		// Stay on the first item. Backbone's collection.at() counts negative indexes from the end,
		// so without this the editor jumped to the last image with a negative index, and kept
		// walking back until it ran off the collection and threw (GH 5056). Return before saving:
		// a disabled button does nothing.
		if (!this.hasPreviousItem()) {
			event.preventDefault();
			return;
		}

		// Save and Update So User Doesn't Have To Press Update Button?
		this.saveItem(event);
		this.updateItem(event);

		// Decrement the index
		this.attachment_index--;

		// Get the model at the new index from the collection
		this.model = this.collection.at(this.attachment_index);

		// Update the attachment_id
		this.attachment_id = this.model.get('id');

		// Re-render the view
		this.render();
	},

	/**
	 * Load the next model in the collection
	 */
	loadNextItem: function (event) {
		// Stay on the last item. Past it, collection.at() returns undefined and the view lost its
		// model: a TypeError, then every field change and save in the modal threw (GH 5056).
		if (!this.hasNextItem()) {
			event.preventDefault();
			return;
		}

		// Save and Update So User Doesn't Have To Press Update Button?
		this.saveItem(event);
		this.updateItem(event);

		// Increment the index
		this.attachment_index++;

		// Get the model at the new index from the collection
		this.model = this.collection.at(this.attachment_index);

		// Update the attachment_id
		this.attachment_id = this.model.get('id');

		// Re-render the view
		this.render();
	},

	/**
	 * Updates the model based on the changed view data
	 */
	updateItem: function (event) {
		let value;
		// Check if the target has a name. If not, it's not a model value we want to store
		if (event.target.name == '') {
			return;
		}

		// Update the model's value, depending on the input type
		if (event.target.type == 'checkbox') {
			value = event.target.checked ? event.target.value : 0;
		} else {
			value = event.target.value;
		}

		// Update the model
		this.model.set(event.target.name, value);
	},

	/**
	 * Saves the image metadata
	 */
	saveItem: function (event) {
		var $error_element = jQuery('#envira-metabox-saving-error');
		if (0 !== $error_element.length) {
			$error_element.hide();
		}

		event.preventDefault();

		var self = this,
			// The image being saved. loadPreviousItem() / loadNextItem() save and then switch
			// this.model straight away, so by the time the response arrives this.model is the next
			// image: the saved image's grid item kept its old data, and reopening it later showed
			// (and on the next navigation re-saved) the old values (GH 5056).
			model = this.model;

		// Tell the View we're loading
		this.trigger('loading');

		// Make an AJAX request to save the image metadata
		wp.media.ajax('envira_gallery_save_meta', {
			context: this,
			data: {
				nonce: envira_gallery_metabox.save_nonce,
				post_id: envira_gallery_metabox.id,
				attach_id: model.get('id'),
				meta: model.attributes
			},
			success: function (response) {
				// Tell the view we've finished successfully
				self.trigger('loaded loaded:success');

				// Assign the model's JSON string back to the underlying item
				var item = JSON.stringify(model.attributes),
					item_element = jQuery('ul#envira-gallery-output li#' + model.get('id'));

				// Assign the JSON
				jQuery(item_element).attr('data-envira-gallery-image-model', item);

				// Update the title and hint
				jQuery('div.meta div.title span', item_element).text(model.get('title'));
				jQuery('div.meta div.title a.hint', item_element).attr('title', model.get('title'));

				// Display or hide the title hint depending on the title length
				if (model.get('title').length > 20) {
					jQuery('div.meta div.title a.hint', item_element).removeClass('hidden');
				} else {
					jQuery('div.meta div.title a.hint', item_element).addClass('hidden');
				}

				// Show the user the 'saved' notice for 1.5 seconds
				var saved = self.$el.find('.saved');
				saved.fadeIn();
				setTimeout(function () {
					saved.fadeOut();
				}, 1500);
			},
			error: function (error_message) {
				// Tell wp.media we've finished, but there was an error
				self.trigger('loaded loaded:error', error_message);
				if (0 === $error_element.length) {
					var saved = this.$el.find('.saved');
					jQuery(saved).after(
						`<span id='envira-metabox-saving-error' style='color: red'>${error_message}</span>`
					);
				} else {
					$error_element.show();
					$error_element.html(error_message);
				}
			}
		});
	},

	/**
	 * Searches Links
	 */
	searchLinks: function (event) {},

	/**
	 * Inserts the clicked link into the URL field
	 */
	insertLink: function (event) {},

	/**
	 * Inserts the direct media link for the Media Library item
	 *
	 * The button triggering this event is only displayed if we are editing a
	 * Media Library item, so there's no need to perform further checks
	 */
	insertMediaFileLink: function (event) {
		// Tell the View we're loading
		this.trigger('loading');

		// Make an AJAX request to get the media link
		wp.media.ajax('envira_gallery_get_attachment_links', {
			context: this,
			data: {
				nonce: envira_gallery_metabox.save_nonce,
				attachment_id: this.model.get('id')
			},
			success: function (response) {
				// Update model
				this.model.set('link', response.media_link);

				// Tell the view we've finished successfully
				this.trigger('loaded loaded:success');

				// Re-render the view
				this.render();
			},
			error: function (error_message) {
				// Tell wp.media we've finished, but there was an error
				this.trigger('loaded loaded:error', error_message);
			}
		});
	},

	/**
	 * Inserts the attachment page link for the Media Library item
	 *
	 * The button triggering this event is only displayed if we are editing a
	 * Media Library item, so there's no need to perform further checks
	 */
	insertAttachmentPageLink: function (event) {
		// Tell the View we're loading
		this.trigger('loading');

		// Make an AJAX request to get the media link
		wp.media.ajax('envira_gallery_get_attachment_links', {
			context: this,
			data: {
				nonce: envira_gallery_metabox.save_nonce,
				attachment_id: this.model.get('id')
			},
			success: function (response) {
				// Update model
				this.model.set('link', response.attachment_page);

				// Tell the view we've finished successfully
				this.trigger('loaded loaded:success');

				// Re-render the view
				this.render();
			},
			error: function (error_message) {
				// Tell wp.media we've finished, but there was an error
				this.trigger('loaded loaded:error', error_message);
			}
		});
	}
});

/**
 * Sub Views
 * - Addons must populate this array with their own Backbone Views, which will be appended
 * to the settings region
 */
var EnviraGalleryChildViews = [];

/**
 * Bulk Edit Sub Views
 * - Addons may populate this array with bulk-edit-specific Backbone Views.
 * - These are combined with EnviraGalleryChildViews during bulk edit.
 */
var EnviraGalleryBulkEditViews = [];

/**
 * Populates the EnviraGalleryImages Backbone collection, which comprises of a set of Envira Gallery Images
 *
 * Called when images are added, deleted, reordered or selected
 *
 * @global           EnviraGalleryImages     The backbone collection of images
 * @param    bool    selected_only           Only populate collection with images the user has selected
 */
function EnviraGalleryImagesUpdate(selected_only) {
	// Clear the collection
	EnviraGalleryImages.reset();

	// Iterate through the gallery images in the DOM, adding them to the collection
	var selector =
			'ul#envira-gallery-output li.envira-gallery-image' + (selected_only ? '.selected' : ''),
		the_image_model = '';

	jQuery(selector).each(function () {
		the_image_model = jQuery(this).attr('data-envira-gallery-image-model') || '';
		the_image_model = the_image_model.replace(/(\r\n|\n|\r)/gm, ''); // remove any line breaks in the JSON (see GH 4254)

		// Build an EnviraGalleryImage Backbone Model from the JSON supplied in the element.
		// A malformed model used to surface only as a console SyntaxError, leaving the editor dead
		// with no explanation (GH 4254). Show a notice, then rethrow rather than skipping the image:
		// media-move.js refreshes this collection and immediately posts the ids it holds, so a
		// silently short collection would move fewer images than the user selected.
		var envira_gallery_image;

		try {
			envira_gallery_image = jQuery.parseJSON(the_image_model);
		} catch (e) {
			// Name the offending element: past reports of this area (GH 4254, GH 4505) took weeks
			// because the console gave no way to tell which image was at fault.
			if (window.console && window.console.warn) {
				window.console.warn('Envira Gallery: could not read an image model.', {
					element: this,
					attribute: the_image_model
				});
			}

			EnviraGalleryShowModelParseNotice();

			throw e;
		}

		// No un-escaping here. PHP hands us alt as plain text and JSON carries it verbatim, so there
		// are no escape slashes to strip - and stripping them anyway ate real backslashes on every
		// save cycle, since EnviraGalleryStripslashes() unescapes `\x` to `x` for any x (#4505).

		// Add the model to the collection
		EnviraGalleryImages.add(new EnviraGalleryImage(envira_gallery_image));
	});

	// Every model read cleanly, so drop a notice left by an earlier attempt. Only on a full pass -
	// a selected-only pass says nothing about the images it did not look at.
	if (!selected_only) {
		jQuery('#envira-gallery-main').find('.envira-gallery-model-parse-error').remove();
	}

	// Update the count in the UI
	// jQuery( '#envira-gallery-main span.count' ).text( jQuery( 'ul#envira-gallery-output li.envira-gallery-image' ).length );
}

/**
 * Shows a notice when an image's model attribute could not be parsed.
 *
 * @since 1.17.1
 */
function EnviraGalleryShowModelParseNotice() {
	var container = jQuery('#envira-gallery-main');

	if (!container.length || container.find('.envira-gallery-model-parse-error').length) {
		return;
	}

	var message =
		typeof envira_gallery_metabox !== 'undefined' && envira_gallery_metabox.model_parse_error
			? envira_gallery_metabox.model_parse_error
			: 'One or more images in this gallery could not be read.';

	container.prepend(
		jQuery('<div/>', {
			class: 'notice notice-warning envira-gallery-model-parse-error'
		}).append(jQuery('<p/>').text(message))
	);
}

/**
 * Strips slashes from the given string, which may have been added to escape certain characters
 *
 * @since 1.4.2.0
 *
 * @param    string  str     String
 * @return   string          String without slashes
 */
function EnviraGalleryStripslashes(str) {
	return (str + '').replace(/\\(.?)/g, function (s, n1) {
		switch (n1) {
			case '\\':
				return '\\';
			case '0':
				return '\u0000';
			case '':
				return '';
			default:
				return n1;
		}
	});
}
