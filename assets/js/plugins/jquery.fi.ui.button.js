/**
 * jQuery Plug-in - Compatible with jQuery-1.4
 *
 * Replaces a button or input[type=submit] with a skinned sliding doors <a>-tag
 *
 * @author David Lindkvist (Fi)
 * @version 1.0 
 * 
 * Example markup:
 * 
 * <form id="myForm">
 *
 *		<input type="submit" value="Click me!" />
 *
 *	</form>
 * 
 * Usage: $('#myForm input[type=submit]').button();
 * 
 */
(function ($) {
	
	//
	// plugin definition
	//
	$.fn.button= function (pluginOptions) {

		// build main options before element iteration
		var opts = $.extend({}, $.fn.button.defaults, pluginOptions);

		// iterate and add create skinned button for each
		this.each(function (i) {
			
			var input = $(this);
			// copy data attributes of the original
			var data = input.data();
			a = $('<a href="#"><span>' + input.val() + '</span></a>');
			a.attr('class', input.attr('class'));
			a.data(data);
			a.addClass(opts.buttonClass);
			a.click(function ( event ) {

				event.preventDefault();
				input.click();

			});
			
			// position input offstage so that it can still receive focus events
			input.css({
				'position': 'absolute',
				'left': '-9999px',
				'width': '0px'
			}).before(a);
			
		});
	
		return this;
	}; //end plugin def
		
	
	//
	// expose plugin defaults
	//
	$.fn.button.defaults = {
		buttonClass: 'global-button'	
	};
	
})(jQuery);