/**
 * jQuery Plug-in - Compatible with jQuery-1.5
 *
 * Creates a confirmation overlay
 * 
 * @author Paul Lewis, Andreas Zecher (Fantasy Interactive)
 * @version 1.0 Plugin created
 * @version 1.1 Adjusted for HTC Developer Website
 * 
 * Sample markup:
 * 		
 * 	  
 * Notes:
 * 		
 * 
 */
(function ($) {
	
	
	//
	// plugin definition
	//
	$.fn.confirmationPopup = function ( pluginOptions ) {

		// build main settings before element iteration
		var settings = $.extend({}, $.fn.confirmationPopup.defaults, pluginOptions);
		
		// iterate through elements
		this.each(function (i, element) {
			
			// bail out if we've already initialised
			if($.data(element,'confirmationInit')) {
				return;
			}
			
			// jQuery elements
			var $element 				= $(element),
				$modalBackground		= $('<div class="modal-overlay-popup-background"></div>').hide(),
				$doc					= $('#doc'),
				$body 					= $(document.body),
				$window					= $(window),
				$popup					= null;
			
			// variables
			var confirmationOK 			= $element.data('confirmation-ok') 		|| settings.confirmationOK,
				confirmationMessage		= $element.data('confirmation-message') || settings.confirmationMessage,
				confirmationMessageSmall		= $element.data('confirmation-message-small') || settings.confirmationMessageSmall,
				targetLink 				= $element.data('target-link'),
				
				$popup		= '<div class="confirmation-popup">' +
								'<div class="confirmation-popup-inner clearfix">' + 
									'<div class="confirmation-popup-message"><span>'+confirmationMessage+'</span></div>' + 
									'<div class="confirmation-popup-message-small"><span>'+confirmationMessageSmall+'</span></div>' + 
									'<div class="confirmation-popup-buttons">' + 
										'<div class="confirmation-popup-buttons-inner">' + 
											'<a class="white-button" href="'+targetLink+'"><span>'+confirmationOK+'</span></a>' +
										'</div>' +
									'</div>' + 
									'<a class="overlay-close btn-close-small" href="#">Close</a>' +
								'</div>' +
							  '</div>';
			
			// now turn into a jQuery object
			$popup		= $($popup).hide();
				
			// callbacks
			var callbacks = {
				
				okClicked:function(event)
				{
					var $this = $(this);
					event.stopPropagation();
					
					// we can let everything else slide
					// because we actually want this
					// anchor to execute
				},
				
				openPopup:function(event)
				{
					var $this = $(this);
					
					// append the modal background
					$body.append($modalBackground);
					$body.append($popup);
					
					callbacks.positionPopup();
					
					// now show / hide
					if ($.support.opacity) {
						$modalBackground.fadeIn(400);
						$popup.fadeIn(300);
					}
					else {
						if(!HTC.isIE(6)) {
							$modalBackground.show();
						}
						
						$popup.show();
					}
					
					return false;
				},
				
				closePopup:function(event)
				{
					var $this = $(this);
					$element.unbind(settings.eventType, callbacks.closePopup);
					$body.unbind('click', callbacks.closePopup);
					
					if ($.support.opacity) {
						$modalBackground.fadeOut(400);
						$popup.fadeOut(300);
					}
					else {
						$modalBackground.hide();
						$popup.hide();
					}
					return false;
				},
				
				preventClosePopup:function()
				{
					return false;
				},
				
				positionPopup:function()
				{
					if (!(HTC.isIE(6) || HTC.isIE(7))) {
						
						$popup.css({
							position: 'fixed',
							left: '50%',
							top: '50%'
						});
					}
					else {
						var bodyTop 		= $window.scrollTop(),
							bodyLeft 		= $window.scrollLeft(),
							bodyHeight 		= $window.height(),
							bodyWidth		= $window.width();
						
						$popup.css({
							position: 'absolute',
							left: bodyLeft + (bodyWidth * .5),
							top: bodyTop + (bodyHeight * .5)
						});
					}
					
					$popup.css({
						marginLeft: -$popup.width() * .5,
						marginTop: -$popup.height() * .5
					});
				}
			}
			
			// set up event listeners			
			$popup.click(callbacks.preventClosePopup);
			$popup.find('.white-button').bind('click', callbacks.okClicked);
			$popup.find('.btn-cancel').bind('click', callbacks.closePopup);
			$popup.find('.overlay-close').bind('click', callbacks.closePopup);
			$window.bind('scroll', callbacks.positionPopup);

      // open popup
      callbacks.openPopup();
						
			// declare the init complete
			$.data(element,'confirmationInit', true);
		});
	
		return this;
	}; //end plugin def
	
	//
	// expose plugin defaults
	//
	$.fn.confirmationPopup.defaults = {
		confirmationMessage:'',
		confirmationMessageSmall:'',
		confirmationOK:''
	};
	
	
})(jQuery);