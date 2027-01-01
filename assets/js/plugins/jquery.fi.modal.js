/**
 * jQuery Plug-in - Compatible with jQuery-1.5
 *
 * Creates a modal window
 * 
 * @author Kris Hedstrom (Fantasy Interactive)
 * @version 1.0 Plugin created
 * 
 * Sample markup:
 * <a href="#" class="trigger-modal green-button" style="font-size: 13px" data-modal-type="html" data-modal-content="#confirm-or-error"><span>Trigger modal window: Login form</span></a>
 * 
 * Notes:
 *  The modal takes a few different types of content:
 *		- inline:
 *			Places the text string contained within data-modal-content attribute in the modal window
 *		- html:
 *			Duplicates (but changes IDs) of content matched by data-model-content (should be a CSS selector). This assumes the content to be duplicated exists on the page (preferably hiddden somewhere)
 * 		- ajax:
 *			@TODO
 */
(function ($) {
	
	
	//
	// plugin definition
	//
	$.fn.modal = function(pluginOptions) {

		// build main settings before element iteration
		var settings = $.extend({}, $.fn.modal.defaults, pluginOptions);
		
		// iterate through elements
		this.each(function (i, element) {
			
			// jQuery elements
			var $element = $(element),
				$modalBackground = ($('.modal-overlay-popup-background').length === 0) ? $('<div class="modal-overlay-popup-background"></div>').hide() : $('.modal-overlay-popup-background'),
				$doc = $('#doc'),
				$body = $(document.body),
				$window = $(window),
				$modal;
			
			// variables
			var modalType = $element.data('modal-type') || settings.modalType;
			
			if(modalType === 'html') {
				content = $($element.data('modal-content')).clone();
				// change ids
				content.attr('id', 'modal-' + content.attr('id'));
				// change ids of children elements as well
				var children = content.find('*');
				for(var j = 0, l = children.length; j < l; j++) {
					if($(children[j]).attr('id')) {
						$(children[j]).attr('id', 'modal-' + $(children[j]).attr('id'));
					} else if($(children[j]).attr('for')) {
							$(children[j]).attr('for', 'modal-' + $(children[j]).attr('for'));
						}
				}
				
				/**
				 * Special cases. @TODO: clean this up. Abstract out as callbacks.
				 */
				
				// initialize buttons
				$('#modal-compact_login_submit', content).button({ buttonClass: "white-button" });
				$('#modal-legal_terms_form_submit', content).button({buttonClass: "white-button"});
				
				// initialize checkboxes
				children.filter('input[type="checkbox"]').checkbox();
				// initialize placeholders
				children.filter('input[placeholder]').placeholder({force: true});
				// initialize validation
				$('#modal-login, #modal-legal_terms_form', content).validate({"showConfirmationPopup": true});
				
				// trigger event on hidden anchor if we're error free
				$('#modal-legal_terms_form', content).bind('submit', function(e) {
					e.preventDefault();
					if($('input.invalid', content).length === 0) {
						$('a.trigger-modal', content).trigger('click');
					}
				});
				
			} else if(modalType === 'ajax') {
				// @TODO: implement ajax
			} else {
				content = $element.data('modal-content');
			}
			
			$modal = 	'<div class="modal">' +
							'<div class="hd">' +
								'<div></div>' + 
							'</div>' +
							'<div class="bd1">' +
								'<div class="bd2">' +
									'<div class="bd3">' +
										'<div class="bd-content">' +
											content +
										'</div>' +
									'</div>' +
								'</div>' +
							'</div>' +
							'<div class="ft">' +
								'<div></div>' +
							'</div>' +
							'<a class="overlay-close btn-close-small" href="#">Close</a>' +
						'</div>';
			
			// now turn into a jQuery object, if one doesn't already exist (we only ever need one modal per page)
			if($('.modal').length === 0) {
				$modal = $($modal).hide();
				// append the modal background
				$body.append($modalBackground);
				$body.append($modal);
			} else {
				$modal = $('.modal');
			} 
			
			$content = $('.bd-content');

			// callbacks
			var callbacks = {
				
				okClicked:function(event) {
					var $this = $(this);
					event.stopPropagation();
					
					// we can let everything else slide
					// because we actually want this
					// anchor to execute
				},
				
				openPopup:function(event) {
					var $this = $(this);
					
					// update the content
					$content.html(content);
					
					// cancel click
					$content.find('.cancel').bind('click', function(e) {
						e.preventDefault();
						callbacks.closePopup();
					});
					
					// position modal
					callbacks.positionModal();
					
					// now show / hide
					if ($.support.opacity) {
						$modalBackground.fadeIn(400);
						$modal.fadeIn(300);
					}
					else {
						if(!HTC.isIE(6)) {
							$modalBackground.show();
						}
						
						$modal.show();
					}
					
					return false;
				},
				
				closePopup:function(event) {
					
					var $this = $(this);
					if(settings.oneTimeOnly) {
						$element.unbind(settings.eventType, callbacks.closePopup);
						$body.unbind('click', callbacks.closePopup);
					}

					if ($.support.opacity) {
						$modalBackground.fadeOut(400);
						$modal.fadeOut(300);
					}
					else {
						$modalBackground.hide();
						$modal.hide();
					}
					return false;
				},
				
				preventClosePopup:function() {
					return false;
				},
				
				positionModal:function() {
					if (!(HTC.isIE(6) || HTC.isIE(7))) {
						
						$modal.css({
							position: 'fixed',
							left: '50%',
							top: '50%'
						});
					}
					else {
						var bodyTop = $window.scrollTop(),
							bodyLeft = $window.scrollLeft(),
							bodyHeight = $window.height(),
							bodyWidth = $window.width();
						
						$modal.css({
							position: 'absolute',
							left: bodyLeft + (bodyWidth * 0.5),
							top: bodyTop + (bodyHeight * 0.5)
						});
					}
					
					$modal.css({
						marginLeft: -$modal.width() * 0.5,
						marginTop: -$modal.height() * 0.5
					});
				}
			};
			
			// set up event listeners
			$modal.find('.btn-cancel').live('click', callbacks.closePopup);
			$modal.find('.overlay-close').bind('click', callbacks.closePopup);
			$window.bind('scroll', callbacks.positionModal);

			// open popup
			callbacks.openPopup();
		});
	
		return this;
	}; //end plugin def
	
	//
	// expose plugin defaults
	//
	$.fn.modal.defaults = {
		modalType: 'inline', // type of content for the modal window. Possible values: inline (text via data attribute), html (inline / on-page html), or ajax (needs to be implemented)
		oneTimeOnly: false // should the modal only fire the first time?
	};
	
	
})(jQuery);