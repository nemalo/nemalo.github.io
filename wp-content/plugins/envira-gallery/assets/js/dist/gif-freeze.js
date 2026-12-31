/**
 * Envira Gallery: freeze animated GIFs until hover.
 *
 * Loaded only for galleries with "Freeze Animated GIFs?" turned on. The first
 * frame of every GIF in the gallery grid is drawn on a canvas laid over the
 * image. Hovering or focusing the item hides the canvas, so the GIF plays;
 * leaving it shows the first frame again.
 *
 * The <img> itself is never changed (no wrapper, no new attribute, no src
 * swap), so layouts, lazy loading, the lightbox and addons that read the image
 * keep working, and a failure here leaves the gallery as it was.
 *
 * @since 1.20.0
 */
( function ( window, document ) {
	'use strict';

	if ( ! document.addEventListener || ! window.HTMLCanvasElement ) {
		return;
	}

	const GALLERY = '.envira-gif-freeze';
	const ITEM = '.envira-gallery-item';
	// Vertical Focus shows its featured image in a copied item body that
	// sits outside any item.
	const ITEM_INNER = '.envira-gallery-item-inner';
	const FRAME_CLASS = 'envira-gif-freeze-frame';
	const PLAYING_ATTR = 'data-envira-gif-playing';
	const GIF_URL = /\.gif(?:$|[?#])/i;
	// A tap sends emulated mouse and focus events right after the touch.
	const TOUCH_GRACE_MS = 1000;

	let lastTouch = 0;

	const resizeObserver =
		'function' === typeof window.ResizeObserver
			? new window.ResizeObserver( function ( entries ) {
					for ( let i = 0; i < entries.length; i++ ) {
						const frame = frameOf( entries[ i ].target );
						if ( frame ) {
							place( entries[ i ].target, frame );
						}
					}
			  } )
			: null;

	/**
	 * Whether the element sits inside a gallery that freezes GIFs.
	 *
	 * @param {Element} el Element.
	 * @return {boolean} True inside such a gallery.
	 */
	function inGallery( el ) {
		return !! ( el && el.closest && el.closest( GALLERY ) );
	}

	/**
	 * The element whose hover or focus plays the GIF: its gallery item, or
	 * the item body for an image shown outside one. An image outside both is
	 * never frozen, as nothing could play it.
	 *
	 * @param {Element} el Element inside a gallery.
	 * @return {Element|null} Hover zone.
	 */
	function zoneOf( el ) {
		return el.closest( ITEM ) || el.closest( ITEM_INNER );
	}

	/**
	 * The canvas drawn for an image, if it is still in the page.
	 *
	 * @param {Element} img Gallery image.
	 * @return {HTMLCanvasElement|null} Frame canvas.
	 */
	function frameOf( img ) {
		const frame = img.enviraGifFrame;
		return frame && frame.parentNode ? frame : null;
	}

	/**
	 * Whether the image currently shows a real GIF file. The lazy-load
	 * placeholder (a data: URI) and unloaded images do not count.
	 *
	 * @param {HTMLImageElement} img Gallery image.
	 * @return {boolean} True for a loaded GIF.
	 */
	function showsGif( img ) {
		const src = img.currentSrc || img.src || '';
		return img.complete && img.naturalWidth > 1 && 0 !== src.indexOf( 'data:' ) && GIF_URL.test( src );
	}

	/**
	 * Lay the canvas exactly over the image's content box.
	 *
	 * @param {HTMLImageElement}  img   Gallery image.
	 * @param {HTMLCanvasElement} frame Its canvas.
	 */
	function place( img, frame ) {
		const cs = window.getComputedStyle( img );
		const padLeft = parseFloat( cs.paddingLeft ) || 0;
		const padTop = parseFloat( cs.paddingTop ) || 0;
		const padX = padLeft + ( parseFloat( cs.paddingRight ) || 0 );
		const padY = padTop + ( parseFloat( cs.paddingBottom ) || 0 );
		const borderBox = 'border-box' === cs.boxSizing;
		// The computed size keeps fractions (clientWidth rounds), so the
		// canvas never leaves a sub-pixel strip of the moving GIF showing.
		let width = parseFloat( cs.width );
		let height = parseFloat( cs.height );
		if ( isNaN( width ) || isNaN( height ) ) {
			width = img.clientWidth - padX;
			height = img.clientHeight - padY;
		} else if ( borderBox ) {
			width -= padX + ( parseFloat( cs.borderLeftWidth ) || 0 ) + ( parseFloat( cs.borderRightWidth ) || 0 );
			height -= padY + ( parseFloat( cs.borderTopWidth ) || 0 ) + ( parseFloat( cs.borderBottomWidth ) || 0 );
		}
		const style = frame.style;

		style.left = img.offsetLeft + img.clientLeft + padLeft + 'px';
		style.top = img.offsetTop + img.clientTop + padTop + 'px';
		style.width = Math.max( 0, width ) + 'px';
		style.height = Math.max( 0, height ) + 'px';

		// offsetLeft/Top round to whole pixels: nudge by the sub-pixel rest.
		// Skipped under a scale transform, where screen and CSS pixels differ.
		const box = img.getBoundingClientRect();
		const at = frame.getBoundingClientRect();
		if ( width > 0 && Math.abs( at.width / width - 1 ) < 0.01 ) {
			const dx = box.left + ( parseFloat( cs.borderLeftWidth ) || 0 ) + padLeft - at.left;
			const dy = box.top + ( parseFloat( cs.borderTopWidth ) || 0 ) + padTop - at.top;
			if ( Math.abs( dx ) < 1 && Math.abs( dy ) < 1 ) {
				style.left = parseFloat( style.left ) + dx + 'px';
				style.top = parseFloat( style.top ) + dy + 'px';
			}
		}
	}

	/**
	 * Copy the image's look onto the canvas (fit, rounding, theme filter).
	 * Called only while the item is not hovered, so a hover-only filter is
	 * never copied.
	 *
	 * @param {HTMLImageElement}  img   Gallery image.
	 * @param {HTMLCanvasElement} frame Its canvas.
	 */
	function copyLook( img, frame ) {
		const cs = window.getComputedStyle( img );
		const style = frame.style;

		style.objectFit = cs.objectFit;
		style.objectPosition = cs.objectPosition;
		style.borderRadius = cs.borderRadius;
		style.filter = cs.filter;
		style.zIndex = 'auto' === cs.zIndex ? '' : cs.zIndex;
	}

	/**
	 * Remove the canvas of an image that no longer shows a GIF.
	 *
	 * @param {HTMLImageElement} img Gallery image.
	 */
	function unfreeze( img ) {
		const frame = frameOf( img );
		if ( frame ) {
			frame.parentNode.removeChild( frame );
		}
		img.enviraGifFrame = null;
		if ( resizeObserver ) {
			resizeObserver.unobserve( img );
		}
	}

	/**
	 * Draw the image's first frame on its canvas. Runs on every load of the
	 * image, so a lazy-load or responsive swap to a larger file redraws it.
	 *
	 * @param {HTMLImageElement} img Gallery image.
	 */
	function freeze( img ) {
		const zone = zoneOf( img );

		if ( ! zone || ! showsGif( img ) ) {
			unfreeze( img );
			return;
		}

		let frame = frameOf( img );
		let created = false;

		if ( ! frame ) {
			frame = document.createElement( 'canvas' );
			frame.className = FRAME_CLASS;
			frame.setAttribute( 'aria-hidden', 'true' );
			frame.style.position = 'absolute';
			frame.style.pointerEvents = 'none';
			frame.style.margin = '0';
			frame.style.padding = '0';
			frame.style.border = '0';
			frame.style.maxWidth = 'none';
			created = true;
		}

		frame.width = img.naturalWidth;
		frame.height = img.naturalHeight;

		try {
			// Canvas spec: an animated image draws its first frame.
			// A CPU-backed canvas paints with the page, so a rotated item (the
			// Polaroid theme) gets smoothed edges like the image underneath.
			frame.getContext( '2d', { willReadFrequently: true } ).drawImage( img, 0, 0 );
		} catch {
			// Nothing drawable (e.g. a broken file): leave the GIF as it was.
			unfreeze( img );
			return;
		}

		if ( created ) {
			// A copied item body brings a blank, unowned canvas along.
			const copied = img.nextElementSibling;
			if ( copied && copied.classList.contains( FRAME_CLASS ) && ! copied.enviraGifImg ) {
				copied.parentNode.removeChild( copied );
			}
			img.parentNode.insertBefore( frame, img.nextSibling );
			img.enviraGifFrame = frame;
			frame.enviraGifImg = img;
			if ( resizeObserver ) {
				resizeObserver.observe( img );
			}
		}

		const playing = zone.hasAttribute( PLAYING_ATTR );

		if ( ! playing ) {
			copyLook( img, frame );
		}
		place( img, frame );
		frame.style.visibility = playing ? 'hidden' : '';
	}

	/**
	 * Show or hide every canvas inside a hover zone.
	 *
	 * @param {Element} zone Hover zone.
	 * @param {boolean} play True to play the GIFs.
	 */
	function setPlaying( zone, play ) {
		if ( play ) {
			zone.setAttribute( PLAYING_ATTR, '' );
		} else {
			zone.removeAttribute( PLAYING_ATTR );
		}

		const frames = zone.querySelectorAll( '.' + FRAME_CLASS );
		for ( let i = 0; i < frames.length; i++ ) {
			const img = frames[ i ].enviraGifImg;
			if ( img && ! play ) {
				place( img, frames[ i ] );
			}
			frames[ i ].style.visibility = play ? 'hidden' : '';
		}
	}

	/**
	 * The hover zone an event happened in, when it holds a frozen GIF.
	 *
	 * @param {Event} e Mouse or focus event.
	 * @return {Element|null} Hover zone.
	 */
	function zoneForEvent( e ) {
		const target = e.target;
		if ( ! target || ! target.closest || ! inGallery( target ) ) {
			return null;
		}
		const zone = zoneOf( target );
		return zone && zone.querySelector( '.' + FRAME_CLASS ) ? zone : null;
	}

	/**
	 * Whether an element has keyboard focus. Focus from a mouse click, or
	 * focus put back by script after the lightbox closes, does not count.
	 *
	 * @param {Element} el Element.
	 * @return {boolean} Keyboard-focused.
	 */
	function keyboardFocused( el ) {
		try {
			return el.matches( ':focus-visible' );
		} catch ( err ) {
			// Browsers without :focus-visible: any focus counts.
			return el === document.activeElement;
		}
	}

	/**
	 * Whether the pointer is over a hover zone.
	 *
	 * @param {Element} zone Hover zone.
	 * @return {boolean} Hovered.
	 */
	function hovered( zone ) {
		try {
			return zone.matches( ':hover' );
		} catch ( err ) {
			return false;
		}
	}

	/**
	 * Delegated enter/leave handler. Moving between children of one item is
	 * not a leave. Hover and keyboard focus each play the GIF, so ending one
	 * freezes it only when the other is not still active.
	 *
	 * @param {boolean} play  True on enter.
	 * @param {boolean} focus True for focus events, false for mouse events.
	 * @return {Function} Event handler.
	 */
	function onCross( play, focus ) {
		return function ( e ) {
			// Touch screens stay frozen: a tap opens the lightbox, it does not play.
			if ( play && Date.now() - lastTouch < TOUCH_GRACE_MS ) {
				return;
			}
			const zone = zoneForEvent( e );
			if ( ! zone || ( e.relatedTarget && zone.contains( e.relatedTarget ) ) ) {
				return;
			}
			if ( play && focus && ! keyboardFocused( e.target ) ) {
				return;
			}
			if ( ! play ) {
				const active = document.activeElement;
				const stillFocused = ! focus && active && zone.contains( active ) && keyboardFocused( active );
				if ( stillFocused || ( focus && hovered( zone ) ) ) {
					return;
				}
			}
			setPlaying( zone, play );
		};
	}

	/**
	 * Freeze every GIF already loaded in a freezing gallery.
	 */
	function scan() {
		const imgs = document.querySelectorAll( GALLERY + ' img' );
		for ( let i = 0; i < imgs.length; i++ ) {
			if ( showsGif( imgs[ i ] ) ) {
				freeze( imgs[ i ] );
			}
		}
	}

	// Image load events do not bubble, so listen in the capture phase. This
	// catches the first load, lazy-load swaps and images added later
	// (pagination, Load More).
	document.addEventListener(
		'load',
		function ( e ) {
			const img = e.target;
			if ( img && 'IMG' === img.tagName && inGallery( img ) ) {
				freeze( img );
			}
		},
		true
	);

	function onTouch( e ) {
		if ( ! e.pointerType || 'touch' === e.pointerType ) {
			lastTouch = Date.now();
		}
	}
	const passive = { capture: true, passive: true };
	document.addEventListener( 'pointerdown', onTouch, passive );
	document.addEventListener( 'pointerup', onTouch, passive );
	document.addEventListener( 'touchstart', onTouch, passive );
	document.addEventListener( 'touchend', onTouch, passive );

	document.addEventListener( 'mouseover', onCross( true, false ) );
	document.addEventListener( 'mouseout', onCross( false, false ) );
	document.addEventListener( 'focusin', onCross( true, true ) );
	document.addEventListener( 'focusout', onCross( false, true ) );

	window.addEventListener( 'resize', function () {
		const frames = document.querySelectorAll( GALLERY + ' .' + FRAME_CLASS );
		for ( let i = 0; i < frames.length; i++ ) {
			if ( frames[ i ].enviraGifImg ) {
				place( frames[ i ].enviraGifImg, frames[ i ] );
			}
		}
	} );

	if ( 'loading' === document.readyState ) {
		document.addEventListener( 'DOMContentLoaded', scan );
	} else {
		scan();
	}
} )( window, document );
