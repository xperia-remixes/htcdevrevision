/**
 * jQuery Plug-in - Compatible with jQuery-1.5
 *
 * Placeholder polyfill
 * 
 * @author Kris Hedstrom (Fantasy Interactive)
 * @version 1.0   Created plug-in
 * 
 * Sample markup:
 * 	  <input placeholder="This is the default text" />
 * 
 */
(function ($) {

	$.fn.placeholder = function(options) {
		
		// build main settings before element iteration
		var settings = $.extend({}, $.fn.placeholder.defaults, options);
		
		// check if placeholder attributes are supported
		var isSupported = function () {
		    return 'placeholder' in document.createElement('input');
		};
		// check if we need to fallback from placeholder attribute
		if (!isSupported() || settings.force === true) {
		    // if so use fallback method
			// iterate through elements
			this.each(function (i, element) {
				var target = $(element);
				// check for password fields, they need special treatment
				if(target.attr('type') === 'password') {
					pw(target);
				}
				var placeholder = target.attr('placeholder');
				if (placeholder) {
					target.addClass(settings.placeholderClass);
					target.val(placeholder);
					
					/**
					 * events
					 */
					target.bind('focus', function (e) {
						setFocus($(this), placeholder);
					});

					target.bind('blur', function (e) {
						setBlur($(this), placeholder);
					});

				}
			});
		}
		
		// create an input text field for IE
		function pw(el) {
			// copy certain attributes for original
			var placeholder = el.attr('placeholder');
			el.attr('placeholder', '').hide(); // remove placeholder
			var classes = el.attr('class');
			var input = $('<input type="text"/>');
			input.attr('class', classes).val(placeholder).removeClass('validate');
			el.after(input);
			input.bind('focus', function(e) {
				e.preventDefault();
				input.hide();
				el.show().focus();	
			});
			el.bind('blur', function(e) {
				e.preventDefault();
				if(el.val() === '') {
					el.hide();
					input.show();
				}
			});
		}
		
		function setFocus(el, placeholder) {
			el.addClass(settings.focusClass);
			if (el.val() === placeholder) {
				el.removeClass(settings.placeholderClass);
				el.val('');
			}
		}
		
		function setBlur(el, placeholder) {
			var val = el.val();
			el.removeClass(settings.focusClass);
			if (val === '') {
				el.addClass(settings.placeholderClass);
				el.val(placeholder);
			}
		}
		
		return this;
	
	}; //end plugin def
	
	//
	// expose plugin defaults
	//
	$.fn.placeholder.defaults = {
		focusClass: 'focused', // CSS class to set on target on focus
		force: false, // force the input field to use fallback solution? Useful for testing
		placeholderClass: 'default' // CSS class for default (placeholder) styling
	};
	
	
})(jQuery);