/**
 * jQuery Plug-in - Compatible with jQuery-1.5
 *
 * Validates the input from a component
 * 
 * @author Paul Lewis, Andreas Zecher, Kris Hedstrom (Fantasy Interactive)
 * @version 1.0   Created plug-in
 * @version 1.1   Option for showing confirmation popup
 * @version 1.2   Adding new validations (updating email regex)

 * Sample markup:
 * 	  <input name="email" class="validate" 
 * 		data-validation-type="Email" 
 * 		data-validation-error-message="Invalid Email Address" 
 * 		data-validation-error-message-context=".errorMessageContainer" 
 * 		data-validation-error-message-element=".error" 
 * 		type="text"/>
 * 
 * Attributes:
 * 	  data-validation-type: the validation type to use. Valid type: AlphaNumeric, Alpha, Numeric, Email, SimpleString, NotEmpty
 * 	  data-validation-error-message: the localized message to show when validation fails
 * 	  validation-error-message-element: the selector to use to find the error message div.
 *    validation-error-message-context: The context to search for the error selector 
 * 	  NOTE: If validation-error-message-context is empty or not defined then the validation-error-message-element is used in a .siblings() jQuery call so should live along side the input in the DOM
 * 
 * Notes:
 * 	  Whenever the validation is performed a 'classChanged' event is triggered on the
 * 	  original element which the skin can use to handle rendering changes
 * 
 */
(function ($) {
	
	
	//
	// plugin definition
	//
	$.fn.validate = function ( pluginOptions ) {

		// build main settings before element iteration
		var settings = $.extend({}, $.fn.validate.defaults, pluginOptions);
		
		// iterate through elements
		this.each(function (i, element) {
			// get the element
			var $element 	= $(element);
			// handle the forms inside the element
			// being submitted
			$element.delegate('input[type=submit]',
				'click',
				function() {
				// get the form
				var $this = $(this).closest("form");
				
				// now trigger the validation on each item
				$('.validate', $this).trigger( settings.eventType );

				// check if form is valid (and that it's not using default/placeholder values)
				//var valid = ($('.'+settings.invalidClass + ', .default:not(.no-bots)', $this).length === 0); //buggy
				var valid = ($('#' + $this.attr("id") + ' .' + settings.invalidClass ).length === 0);

				// make sure that the submit event
				// is fired on the form
				if( valid ) {
					$this.trigger("submit");
				} 
				
				return false;
			});
						
			// create a live watch on validatable
			// elements inside
			$element.delegate('.validate',
				settings.eventType,
				function()
				{
					// when the event occurs
					// check the content against
					// the validation type
					var $this = $(this);
					var regExpTest = $this.data('validation-type');
					if(!regExpTest || !$.fn.validate.types[regExpTest])
						throw("You must choose a validation type, and one that exists.");
					else
					{
						if(regExpTest === 'CompareField') {
							var compareField = $($this.data('validation-compare-field')).val();
							if($this.val() !== compareField) {
								setValid($this, true);
							}
						} else if( $this.attr("type") === "checkbox" && regExpTest === "NotEmpty" ) {
								
								// see if this checkbox is part of a group in the same form
								var $form = $this.closest('form');
						
								if ($form.length) {
									// select all validation checkboxes with the same name in this form group
									var $checkboxes = $('input[type=checkbox][name=' + $this.attr('name') + '].validate', $form); 
									
									// at least one of them need to be not empty
									setValid($this, !$checkboxes.is(':checked') );
								} 
								else {
									// validate this checkbox alone
									setValid($this, !$this.is(':checked') );
								}
								
						} else {
							
							// get value
							var currentValue = "";
							if ( $this.is("select") ) {
								currentValue = $this.find('option:selected').val();
							} else {
								currentValue =  HTC.getLabelInputValue( $this ).replace(/\r?\n/,"");
							}
							// check the value
							regExpTest = $.fn.validate.types[regExpTest];
							setValid($this, !currentValue.match(regExpTest));
							
						}
					}
				});
			
			// add the live watch for the clear
			// event on each .validate item
			$element.delegate('.validate',
				settings.clearEventType,
				function()
				{
					setValid($(this), false);
				});
				
			/**
			 * Helper function for setting the valid
			 * state of the element
			 * 
			 * @param {jQuery Element} The element to apply the style to
			 * @param {Boolean} Whether the element is valid
			 */		
			function setValid($validated, invalid)
			{

				var $errorMessageElement		= null;				
				var errorMessageContextName		= $validated.data('validation-error-message-context');
				var errorMessageElementName 	= $validated.data('validation-error-message-element');				
				var errorMessageString		 	= $validated.data('validation-error-message') || settings.errorMessage;								
				
				if( errorMessageElementName ) {
					//Check if the context is defined
					if( errorMessageContextName === "this" ) {
						//Use the plugins context
						$errorMessageElement = $element.find( errorMessageElementName );						
					} else if (errorMessageContextName) {
						//Use the context to find the $errorMessageElement						
						$errorMessageElement = $( errorMessageContextName ).find( errorMessageElementName );						
					} else {
						//Find the element by using the siblings call
						$errorMessageElement = $validated.siblings(errorMessageElementName);
					} 
															
				}
				// toggle the error class
				$validated.toggleClass(settings.invalidClass, invalid);
				$validated.toggleClass(settings.validClass, !invalid);
				
				// now trigger the class change event
				// for the original element, so the skin
				// can handle it, if there is one
				$validated.trigger('classChanged');
				
				// set the error message
				if( $errorMessageElement  ) {
					$errorMessageElement.html(invalid ? errorMessageString : '');
				}	
							
			}

		});
	
		return this;
	}; //end plugin def
	
	//
	// expose plugin defaults
	//
	$.fn.validate.defaults = {
		errorMessage: 	'Invalid',
		eventType: 		'blur',
		clearEventType: 'focus',
		invalidClass: 	'invalid',
		validClass: 	'valid',
		showConfirmationPopup: false 
	};
	
	//
	// Validation Types
	//
	$.fn.validate.types = {
		AlphaNumeric:	/^[a-zA-Z0-9]+$/g,
		Alpha:			/^[a-zA-Z]+$/g,
		Numeric:		/^[0-9]+$/g,
		Email:			/^([\w\!\#$\%\&\'\*\+\-\/\=\?\^\`{\|\}\~]+\.)*[\w\!\#$\%\&\'\*\+\-\/\=\?\^\`{\|\}\~]+@((((([a-z0-9]{1}[a-z0-9\-]{0,62}[a-z0-9]{1})|[a-z])\.)+[a-z]{2,6})|(\d{1,3}\.){3}\d{1,3}(\:\d{1,5})?)$/i,
		SimpleString:	/^[a-zA-Z0-9\'\"!\.\?,:]+$/g,
		NotEmpty:		/^.+$/gm,
		Username: 		/^[A-Za-z0-9_]{4,20}$/, // 4 to 20 characters of alphanumeric characters or underscores
		Password: 		/^[A-Za-z0-9@#$%^&*()_]{6,20}$/g, // 6 to 20 characters alphanumeric and a few special characters
		CompareField: 	/none/ // not a regex, needs special case 
	};
	
	
})(jQuery);
