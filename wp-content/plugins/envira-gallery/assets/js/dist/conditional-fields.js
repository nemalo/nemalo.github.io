/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ 744:
/***/ ((__unused_webpack_module, __unused_webpack_exports, __webpack_require__) => {

/* provided dependency */ var jQuery = __webpack_require__(50);
/**
 * jQuery Conditions 1.0.1
 *
 * Copyright 2016 Bejamin Rojas
 * @license Released under the MIT license.
 * http://jquery.org/license
 */
(function ($) {
  'use strict';

  $.fn.conditions = function (conditions) {
    return this.each(function (index, element) {
      var CJS = new ConditionsJS(element, conditions, $.fn.conditions.defaults);
      CJS.init();
    });
  };
  $.fn.conditions.defaults = {
    condition: null,
    actions: {},
    effect: 'appear'
  };
  var ConditionsJS = function ConditionsJS(element, conditions, defaults) {
    var that = this;
    that.element = $(element);
    that.defaults = defaults;
    that.conditions = conditions;
    that._init = false;
    if (!$.isArray(that.conditions)) {
      that.conditions = [that.conditions];
    }
    $.each(that.conditions, function (i, v) {
      that.conditions[i] = $.extend({}, that.defaults, v);
    });
  };
  ConditionsJS.prototype.init = function () {
    var that = this;
    that._init = true;
    // Set up event listener
    $(that.element).on('change', function () {
      that.matchConditions();
    });
    $(that.element).on('keyup', function () {
      that.matchConditions();
    });

    //Show based on current value on page load
    that.matchConditions(true);
  };
  ConditionsJS.prototype.matchConditions = function (init) {
    var that = this;
    if (!init) {
      that._init = false;
    }
    $.each(that.conditions, function (ind, cond) {
      var condition_matches = false,
        all_conditions_match = true;
      if (!$.isArray(cond.conditions)) {
        cond.conditions = [cond.conditions];
      }
      $.each(cond.conditions, function (i, c) {
        c = $.extend({
          element: null,
          type: 'val',
          operator: '==',
          condition: null,
          multiple: 'single'
        }, c);
        c.element = $(c.element);
        switch (c.type) {
          case 'value':
          case 'val':
            switch (c.operator) {
              case '===':
              case '==':
              case '=':
                if ($.isArray(c.element.val())) {
                  var m_single_condition_matches = false;
                  var m_all_condition_matches = true;
                  $.each(c.element.val(), function (index, value) {
                    if (value === c.condition) {
                      m_single_condition_matches = true;
                    } else {
                      m_all_condition_matches = false;
                    }
                  });
                  condition_matches = 'single' == c.multiple ? m_single_condition_matches : m_all_condition_matches;
                } else {
                  condition_matches = c.element.val() === c.condition;
                }
                break;
              case '!==':
              case '!=':
                if ($.isArray(c.element.val())) {
                  var m_single_condition_matches = false;
                  var m_all_condition_matches = true;
                  $.each(c.element.val(), function (index, value) {
                    if (value !== c.condition) {
                      m_single_condition_matches = true;
                    } else {
                      m_all_condition_matches = false;
                    }
                  });
                  condition_matches = 'single' == c.multiple ? m_single_condition_matches : m_all_condition_matches;
                } else {
                  condition_matches = c.element.val() !== c.condition;
                }
                break;
              case 'array':
                if ($.isArray(c.element.val())) {
                  var m_single_condition_matches = false;
                  var m_all_condition_matches = c.element.val().length === c.condition.length;
                  $.each(c.element.val(), function (index, value) {
                    if ($.inArray(value, c.condition) !== -1) {
                      m_single_condition_matches = true;
                    } else {
                      m_all_condition_matches = false;
                    }
                  });
                  condition_matches = 'single' == c.multiple ? m_single_condition_matches : m_all_condition_matches;
                } else {
                  condition_matches = $.inArray(c.element.val(), c.condition) !== -1;
                }
                break;
              case '!array':
                if ($.isArray(c.element.val())) {
                  var m_single_condition_matches = false;
                  var m_all_condition_matches = true;
                  var selected = [];
                  $.each(c.element.val(), function (index, value) {
                    if ($.inArray(value, c.condition) === -1) {
                      m_single_condition_matches = true;
                    } else {
                      selected.push(value);
                    }
                  });
                  if (selected.length == c.condition.length) {
                    m_all_condition_matches = false;
                  }
                  condition_matches = 'single' == c.multiple ? m_single_condition_matches : m_all_condition_matches;
                } else {
                  condition_matches = $.inArray(c.element.val(), c.condition) === -1;
                }
                break;
            }
            break;
          case 'checked':
            switch (c.operator) {
              case 'is':
                condition_matches = c.element.is(':checked');
                break;
              case '!is':
                condition_matches = !c.element.is(':checked');
                break;
            }
            break;
        }
        if (!condition_matches && all_conditions_match) {
          all_conditions_match = false;
        }
      });
      if (all_conditions_match) {
        if (!$.isEmptyObject(cond.actions["if"])) {
          if (!$.isArray(cond.actions["if"])) {
            cond.actions["if"] = [cond.actions["if"]];
          }
          $.each(cond.actions["if"], function (i, condition) {
            that.showAndHide(condition, cond.effect);
          });
        }
      } else {
        if (!$.isEmptyObject(cond.actions["else"])) {
          if (!$.isArray(cond.actions["else"])) {
            cond.actions["else"] = [cond.actions["else"]];
          }
          $.each(cond.actions["else"], function (i, condition) {
            that.showAndHide(condition, cond.effect);
          });
        }
      }
    });
  };
  ConditionsJS.prototype.showAndHide = function (condition, effect) {
    var that = this;
    switch (condition.action) {
      case 'show':
        that._show($(condition.element), effect);
        break;
      case 'hide':
        that._hide($(condition.element), effect);
        break;
    }
  };
  ConditionsJS.prototype._show = function (element, effect) {
    element.show();
  };
  ConditionsJS.prototype._hide = function (element, effect) {
    element.hide();
  };
})(jQuery);

/***/ }),

/***/ 50:
/***/ ((module) => {

"use strict";
module.exports = jQuery;

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
// This entry need to be wrapped in an IIFE because it need to be in strict mode.
(() => {
"use strict";

// EXTERNAL MODULE: ./envira-gallery/assets/js/conditions.js
var conditions = __webpack_require__(744);
;// CONCATENATED MODULE: ./envira-gallery/assets/js/lightbox-themes.js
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
var DEFAULT_LEGACY_LIGHTBOX_THEMES = ['base', 'captioned', 'polaroid', 'showcase', 'sleek', 'subtle'];

/**
 * Return the legacy lightbox theme slugs.
 *
 * @param {Object|undefined} data Localized data (window.envira_conditional_fields).
 * @return {string[]} Theme slugs.
 */
function getLegacyLightboxThemes(data) {
  var list = data && data.legacy_lightbox_themes;
  if (Array.isArray(list) && list.length) {
    return list.map(String);
  }
  return DEFAULT_LEGACY_LIGHTBOX_THEMES.slice();
}
;// CONCATENATED MODULE: ./envira-gallery/assets/js/conditional-fields.js
/* provided dependency */ var conditional_fields_jQuery = __webpack_require__(50);



/**
 * Handles showing and hiding fields conditionally
 */
conditional_fields_jQuery(document).ready(function ($) {
  // Themes that read Caption Position, localized from envirabox_legecy_themes().
  var legacyLightboxThemes = getLegacyLightboxThemes(window.envira_conditional_fields);

  // Show/hide elements as necessary when a conditional field is changed
  $('#envira-gallery-settings input:not([type=hidden]), #envira-gallery-settings select').conditions([{
    // Main Theme Elements
    conditions: {
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base', 'captioned', 'polaroid', 'showcase', 'sleek', 'subtle']
    },
    actions: {
      "if": [{
        element: '#envira-config-lightbox-arrows-box, #envira-config-lightbox-toolbar-box',
        action: 'show'
      }]
    }
  }, {
    // Caption Position only applies to legacy themes. Hide it for every other
    // theme, add-on themes included, on load and when the theme changes.
    conditions: {
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: legacyLightboxThemes
    },
    actions: {
      "if": {
        element: '#envira-config-lightbox-title-display-box',
        action: 'show'
      },
      "else": {
        element: '#envira-config-lightbox-title-display-box',
        action: 'hide'
      }
    }
  }, {
    // Main Theme Elements
    conditions: {
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base_dark', 'base_light']
    },
    actions: {
      "if": [{
        element: '#envira-config-lightbox-arrows-box',
        action: 'show'
      }]
    }
  }, {
    conditions: {
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base_dark', 'base_light']
    },
    actions: {
      "if": [{
        element: '#envira-config-lightbox-toolbar-box',
        action: 'hide'
      }]
    }
  }, {
    // Gallery arrows Dependant on Theme
    conditions: [{
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base', 'captioned', 'polaroid', 'showcase', 'sleek', 'subtle']
    }, {
      element: '[name="_envira_gallery[arrows]"]',
      type: 'checked',
      operator: 'is'
    }],
    actions: {
      "if": {
        element: '#envira-config-lightbox-arrows-position-box',
        action: 'show'
      },
      "else": {
        element: '#envira-config-lightbox-arrows-position-box',
        action: 'hide'
      }
    }
  }, {
    // Gallery arrows Dependant on Theme
    conditions: [{
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base', 'captioned', 'polaroid', 'showcase', 'sleek', 'subtle']
    }],
    actions: {
      "if": {
        element: '#envira-config-fullscreen-box, #envira-config-open-fullscreen-box',
        action: 'hide'
      }
    }
  }, {
    // Gallery arrows Dependant on Theme
    conditions: [{
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base_dark', 'base_light']
    }],
    actions: {
      "if": {
        element: '#envira-config-fullscreen-box, #envira-config-open-fullscreen-box',
        action: 'show'
      }
    }
  }, {
    // Gallery arrows Dependant on Theme
    conditions: [{
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base', 'captioned', 'polaroid', 'showcase', 'sleek', 'subtle']
    }, {
      element: '[name="_envira_gallery[toolbar]"]',
      type: 'checked',
      operator: 'is'
    }],
    actions: {
      "if": {
        element: '#envira-config-fullscreen-box, #envira-config-open-fullscreen-box',
        action: 'show'
      }
    }
  }, {
    // Items that are dependent on dark and new themes
    conditions: [{
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base_dark', 'base_light', 'infinity_light', 'infinity_dark', 'classical_light', 'classical_dark']
    }],
    actions: {
      "if": {
        element: '#envira-config-image-counter',
        action: 'show'
      },
      "else": {
        element: '#envira-config-image-counter',
        action: 'hide'
      }
    }
  }, {
    // Gallery Toolbar
    conditions: [{
      element: '[name="_envira_gallery[toolbar]"]',
      type: 'checked',
      operator: 'is'
    }, {
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base', 'captioned', 'polaroid', 'showcase', 'sleek', 'subtle']
    }],
    actions: {
      "if": [{
        element: '#envira-config-lightbox-toolbar-title-box, #envira-config-lightbox-toolbar-position-box',
        action: 'show'
      }],
      "else": [{
        element: '#envira-config-lightbox-toolbar-title-box, #envira-config-lightbox-toolbar-position-box',
        action: 'hide'
      }]
    }
  }, {
    // Mobile Elements Dependant on Theme
    conditions: [{
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base', 'captioned', 'polaroid', 'showcase', 'sleek', 'subtle']
    }, {
      element: '[name="_envira_gallery[mobile_lightbox]"]',
      type: 'checked',
      operator: 'is'
    }],
    actions: {
      "if": {
        element: '#envira-config-mobile-toolbar-box',
        action: 'show'
      },
      "else": {
        element: '#envira-config-mobile-toolbar-box',
        action: 'hide'
      }
    }
  }, {
    // Mobile Elements Independant of Theme
    conditions: {
      element: '[name="_envira_gallery[mobile_lightbox]"]',
      type: 'checked',
      operator: 'is'
    },
    actions: {
      "if": {
        element: '#envira-config-mobile-touchwipe-box, #envira-config-mobile-touchwipe-close-box, #envira-config-mobile-thumbnails-box, #envira-config-mobile-lightbox-title-caption-box',
        action: 'show'
      },
      "else": {
        element: '#envira-config-mobile-touchwipe-box, #envira-config-mobile-touchwipe-close-box, #envira-config-mobile-thumbnails-box, #envira-config-mobile-lightbox-title-caption-box',
        action: 'hide'
      }
    }
  }, {
    // Mobile Elements Independant of Theme
    conditions: {
      element: '[name="_envira_gallery[mobile_lightbox]"]',
      type: 'checked',
      operator: 'is'
    },
    actions: {
      "if": {
        element: '#envira-config-lightbox-mobile-enable-links',
        action: 'hide'
      },
      "else": {
        element: '#envira-config-lightbox-mobile-enable-links',
        action: 'show'
      }
    }
  }, {
    // Thumbnail Elements Dependant on Theme
    conditions: [{
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base', 'captioned', 'polaroid', 'showcase', 'sleek', 'subtle']
    }, {
      element: '[name="_envira_gallery[thumbnails]"]',
      type: 'checked',
      operator: 'is'
    }],
    actions: {
      "if": {
        element: '#envira-config-thumbnails-position-box',
        action: 'show'
      },
      "else": {
        element: '#envira-config-thumbnails-position-box',
        action: 'hide'
      }
    }
  }, {
    // Thumbnail Elements Independant of Theme
    conditions: [{
      element: '[name="_envira_gallery[thumbnails]"]',
      type: 'checked',
      operator: 'is'
    }],
    actions: {
      "if": {
        element: '#envira-config-thumbnails-custom-size',
        action: 'show'
      },
      "else": {
        element: '#envira-config-thumbnails-custom-size',
        action: 'hide'
      }
    }
  }, {
    // Thumbnail Elements Independant of Theme
    conditions: [{
      element: '[name="_envira_gallery[thumbnails_toggle]"]',
      type: 'checked',
      operator: 'is'
    }],
    actions: {
      "if": {
        element: '#envira-config-thumbnail-hide',
        action: 'show'
      },
      "else": {
        element: '#envira-config-thumbnail-hide',
        action: 'hide'
      }
    }
  }, {
    // Thumbnail Elements Independant of Theme
    conditions: [{
      element: '[name="_envira_gallery[thumbnails_custom_size]"]',
      type: 'checked',
      operator: 'is'
    }],
    actions: {
      "if": {
        element: '#envira-config-thumbnails-height-box, #envira-config-thumbnails-width-box',
        action: 'show'
      },
      "else": {
        element: '#envira-config-thumbnails-height-box, #envira-config-thumbnails-width-box',
        action: 'hide'
      }
    }
  }, {
    // Thumbnail Elements Dependant on Base Theme
    conditions: [{
      element: '[name="_envira_gallery[lightbox_theme]"]',
      type: 'value',
      operator: 'array',
      condition: ['base_dark', 'base_light']
    }, {
      element: '[name="_envira_gallery[thumbnails]"]',
      type: 'checked',
      operator: 'is'
    }],
    actions: {
      "if": {
        element: '#envira-config-thumbnail-button',
        action: 'show'
      },
      "else": {
        element: '#envira-config-thumbnail-button',
        action: 'hide'
      }
    }
  }, {
    // Automatic
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['automatic']
    },
    actions: {
      "if": [{
        element: '#envira-config-standard-settings-box, #envira-config-additional-copy-box, #envira-config-title-caption-position-box, #envira-config-title-caption-column-mobile',
        action: 'hide'
      }, {
        element: '#envira-config-justified-settings-box, #envira-config-mobile-justified-row-height, #envira-config-additional-copy-box-automatic, #envira-config-title-caption-automatic-mobile',
        action: 'show'
      }],
      "else": [{
        element: '#envira-config-standard-settings-box, #envira-config-additional-copy-box, #envira-config-title-caption-position-box, #envira-config-title-caption-column-mobile',
        action: 'show'
      }, {
        element: '#envira-config-justified-settings-box, #envira-config-mobile-justified-row-height, #envira-config-additional-copy-box-automatic, #envira-config-title-caption-automatic-mobile',
        action: 'hide'
      }]
    }
  }, {
    // Automatic
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['blogroll', 'automatic', 'highlight-grid', 'horizontal-carousel', 'horizontal-slideshow', 'bento-grid']
    },
    actions: {
      "if": [{
        element: '#envira-config-columns-box',
        action: 'hide'
      }],
      "else": [{
        element: '#envira-config-columns-box',
        action: 'show'
      }]
    }
  }, {
    // Horizontal Carousel layout settings
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['horizontal-carousel']
    },
    actions: {
      "if": [{
        element: '#envira-config-horizontal-carousel-settings-box',
        action: 'show'
      }],
      "else": [{
        element: '#envira-config-horizontal-carousel-settings-box',
        action: 'hide'
      }]
    }
  }, {
    conditions: [{
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['horizontal-carousel']
    }, {
      element: '[name="_envira_gallery[horizontal_carousel_autoplay]"]',
      type: 'checked',
      operator: 'is'
    }],
    actions: {
      "if": {
        element: '#envira-config-horizontal-carousel-autoplay-delay-row',
        action: 'show'
      },
      "else": {
        element: '#envira-config-horizontal-carousel-autoplay-delay-row',
        action: 'hide'
      }
    }
  }, {
    // Bento Grid - hide title/caption settings (no caption rendering in this layout)
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['bento-grid']
    },
    actions: {
      "if": [{
        element: '#envira-config-additional-copy-box, #envira-config-title-caption-position-box, #envira-config-title-caption-column-mobile',
        action: 'hide'
      }]
    }
  }, {
    // Gallery Description
    conditions: {
      element: '[name="_envira_gallery[description_position]"]',
      type: 'value',
      operator: 'array',
      condition: ['0']
    },
    actions: {
      "if": [{
        element: '#envira-config-description-box',
        action: 'hide'
      }],
      "else": [{
        element: '#envira-config-description-box',
        action: 'show'
      }]
    }
  }, {
    // Gallery image size
    conditions: {
      element: '[name="_envira_gallery[image_size]"]',
      type: 'value',
      operator: 'array',
      condition: ['default']
    },
    actions: {
      "if": [{
        element: '#envira-config-crop-size-box, #envira-config-crop-box',
        action: 'show'
      }],
      "else": [{
        element: '#envira-config-crop-size-box, #envira-config-crop-box',
        action: 'hide'
      }]
    }
  }, {
    // Automatic
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['blogroll']
    },
    actions: {
      "if": [{
        element: '#envira-config-crop-size-box, #envira-config-crop-box',
        action: 'hide'
      }],
      "else": [{
        element: '#envira-config-crop-size-box, #envira-config-crop-box',
        action: 'show'
      }]
    }
  }, {
    // Automatic
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['square']
    },
    actions: {
      "if": [{
        element: '#envira-config-square-size-box',
        action: 'show'
      }, {
        element: '#envira-config-crop-size-box, #envira-config-crop-box, #envira-config-image-size-box',
        action: 'hide'
      }],
      "else": [{
        element: '#envira-config-square-size-box',
        action: 'hide'
      }, {
        element: '#envira-config-crop-size-box, #envira-config-crop-box, #envira-config-image-size-box',
        action: 'show'
      }]
    }
  }, {
    // Hide image size option for horizontal layouts (must run after square rule)
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['horizontal-carousel', 'horizontal-slideshow']
    },
    actions: {
      "if": [{
        element: '#envira-config-image-size-box',
        action: 'hide'
      }],
      "else": [{
        element: '#envira-config-image-size-box',
        action: 'show'
      }]
    }
  }, {
    // Gallery Lightbox
    conditions: {
      element: '[name="_envira_gallery[lightbox_enabled]"]',
      type: 'checked',
      operator: 'is'
    },
    actions: {
      "if": [{
        element: '#envira-lightbox-settings',
        action: 'show'
      }],
      "else": [{
        element: '#envira-lightbox-settings',
        action: 'hide'
      }]
    }
  }, {
    // Gallery Lightbox
    conditions: {
      element: '[name="_envira_gallery[lightbox_enabled]"]',
      type: 'checked',
      operator: 'is'
    },
    actions: {
      "if": [{
        element: '#envira-config-lightbox-enabled-link',
        action: 'hide'
      }],
      "else": [{
        element: '#envira-config-lightbox-enabled-link',
        action: 'show'
      }]
    }
  }, {
    // Album Mobile Images
    conditions: {
      element: '[name="_envira_gallery[mobile]"]',
      type: 'checked',
      operator: 'is'
    },
    actions: {
      "if": [{
        element: '#envira-config-mobile-size-box',
        action: 'show'
      }],
      "else": [{
        element: '#envira-config-mobile-size-box',
        action: 'hide'
      }]
    }
  }, {
    conditions: [{
      element: '[name="_envira_gallery[mobile_thumbnails]"]',
      type: 'checked',
      operator: 'is'
    }, {
      element: '[name="_envira_gallery[mobile_lightbox]"]',
      type: 'checked',
      operator: 'is'
    }, {
      element: '[name="_envira_gallery[mobile_lightbox]"]',
      type: 'checked',
      operator: 'is'
    }],
    actions: {
      "if": {
        element: '#envira-config-mobile-thumbnails-width-box, #envira-config-mobile-thumbnails-height-box',
        action: 'show'
      },
      "else": {
        element: '#envira-config-mobile-thumbnails-width-box, #envira-config-mobile-thumbnails-height-box',
        action: 'hide'
      }
    }
  }, {
    // Album Mobile Touchwipe
    conditions: {
      element: '[name="_envira_gallery[lazy_loading]"]',
      type: 'checked',
      operator: 'is'
    },
    actions: {
      "if": [{
        element: '#envira-config-lazy-loading-delay',
        action: 'show'
      }],
      "else": [{
        element: '#envira-config-lazy-loading-delay',
        action: 'hide'
      }]
    }
  }, {
    // Gallery Sorting
    conditions: {
      element: '#envira-config-sorting-defaults',
      type: 'value',
      operator: 'array',
      condition: ['0', '1']
    },
    actions: {
      "if": [{
        element: '#envira-config-sorting-direction-box',
        action: 'hide'
      }],
      "else": [{
        element: '#envira-config-sorting-direction-box',
        action: 'show'
      }]
    }
  }, {
    // BnB
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['bnb']
    },
    actions: {
      "if": [{
        element: '#envira-config-columns-box, #envira-config-title-caption-column-mobile, #envira-config-gallery-theme-box, #envira-config-margin-box, #envira-config-title-caption-position-box',
        action: 'hide'
      }, {
        element: '#envira-config-gutter-box-mobile',
        action: 'show'
      }, {
        element: '#envira-config-show-more-text-box, #envira-config-bnb-row-height-box, #envira-config-mobile-bnb-row-height-box',
        action: 'show'
      }],
      "else": [{
        element: '#envira-config-gutter-box-mobile',
        action: 'show'
      }, {
        element: '#envira-config-gutter-box-mobile',
        action: 'hide'
      }, {
        element: '#envira-config-show-more-text-box, #envira-config-bnb-row-height-box, #envira-config-mobile-bnb-row-height-box',
        action: 'hide'
      }, {
        element: '#envira-config-gallery-theme-box',
        action: 'show'
      }, {
        element: '#envira-config-margin-box',
        action: 'show'
      }]
    }
  }, {
    // Creative
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['creative', 'highlight-grid']
    },
    actions: {
      "if": [{
        element: '#envira-config-columns-box, #envira-config-title-caption-column-mobile, #envira-config-gallery-theme-box, #envira-config-margin-box, #envira-config-gutter-box, #envira-config-gutter-box-mobile, #envira-config-additional-copy-box, #envira-config-title-caption-position-box',
        action: 'hide'
      }],
      "else": [{
        element: '#envira-config-gutter-box',
        action: 'show'
      }]
    }
  }, {
    // Grid Fixed Title
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['grid-fixed-title']
    },
    actions: {
      "if": [{
        element: '#envira-config-title-caption-column-mobile, #envira-config-gallery-theme-box, #envira-config-gutter-box, #envira-config-gutter-box-mobile, #envira-config-additional-copy-box, #envira-config-title-caption-position-box, #envira-config-display-description-box',
        action: 'hide'
      }, {
        element: '#envira-config-description-box, #envira-config-margin-box',
        action: 'show'
      }],
      "else": [{
        element: '#envira-config-display-description-box',
        action: 'show'
      }]
    }
  }, {
    // Vertical
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['vertical', 'highlight-grid']
    },
    actions: {
      "if": [{
        element: '#envira-config-columns-box, #envira-config-title-caption-column-mobile, #envira-config-gallery-theme-box, #envira-config-margin-box, #envira-config-gutter-box, #envira-config-gutter-box-mobile, #envira-config-additional-copy-box, #envira-config-title-caption-position-box, #envira-config-exif-box',
        action: 'hide'
      }],
      "else": [{
        element: '#envira-config-gutter-box',
        action: 'show'
      }]
    }
  }, {
    // Spread Harmony
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['spread-harmony']
    },
    actions: {
      "if": [{
        element: '#envira-config-columns-box, #envira-config-title-caption-column-mobile, #envira-config-gallery-theme-box, #envira-config-gutter-box-mobile, #envira-config-additional-copy-box, #envira-config-title-caption-position-box, #envira-config-exif-box',
        action: 'hide'
      }],
      "else": [{
        element: '#envira-config-gutter-box',
        action: 'show'
      }]
    }
  }, {
    // Vertical Line Grid
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['vertical-line-grid']
    },
    actions: {
      "if": [{
        element: '#envira-config-gallery-theme-box, #envira-config-gutter-box-mobile, #envira-config-exif-box',
        action: 'hide'
      }]
    }
  },
  // Horizontal Slideshow
  {
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['horizontal-slideshow']
    },
    actions: {
      "if": [{
        element: '#envira-config-columns-box, #envira-config-gallery-theme-box, #envira-config-gutter-box, #envira-config-gutter-box-mobile, #envira-config-margin-box, #envira-config-display-description-box, #envira-config-description-box',
        action: 'hide'
      }],
      "else": [{
        element: '#envira-config-gutter-box',
        action: 'show'
      }]
    }
  }, {
    // Horizontal Carousel — hide Column Gutter Width. Swiper spaces slides via
    // its space-between option, so the stored gutter is ignored at render (see
    // Horizontal_Carousel_Item). No `else`, and placed last so the Horizontal
    // Slideshow rule's trailing `else: show` cannot re-reveal it.
    conditions: {
      element: '[name="_envira_gallery[layout]"]',
      type: 'value',
      operator: 'array',
      condition: ['horizontal-carousel']
    },
    actions: {
      "if": [{
        element: '#envira-config-gutter-box, #envira-config-gutter-box-mobile',
        action: 'hide'
      }]
    }
  }]);
});
})();

/******/ })()
;