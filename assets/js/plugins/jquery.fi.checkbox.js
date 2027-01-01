/**
 * jQuery Fi Checkbox Component
 * 
 * Replaces checkboxes and radio buttons with a styled span tag. The change 
 * event on the checkbox is monitored and the span style will be toggled 
 * whenever a change is detected. This has been tested using both implicit 
 * and explicit label elements in Firefox, Webkit, and IE.
 * 
 * @author		David Lindkvist (Fi)
 * @author		Joseph Schmitt (Fi)
 * @author		Kevin Sweeney (Fi)
 * @author      Heidi Hunter (Fi)

 * @version		1.0
 * @version     1.1 Added support for checkbox groups
 * @version 	1.2 Hjortur Hilmarsson (Fi)
 *  - Added event listener and states for validation classess
 * 	- added for label elements, so it works in ie6 & ie7
 * 	- Added option to have label inside the replacement span
 * 
 * @copyright	Copyright (c) 2009 Fantasy Interactive, Inc.
 * @license		Dual licensed under the MIT and GPL licenses:
 * 				http://www.opensource.org/licenses/mit-license.php
 * 				http://www.gnu.org/licenses/gpl.html
 * 
 * -----------------------------------------------------------------------------
 * OPTIONS
 * -----------------------------------------------------------------------------
 * 
 * 1. {String}		styleClass			CSS class name of default state
 * 2. {String}		checkedStyleClass	CSS class name of selected state
 * 3. {String}		extraClassNames		CSS class names that can be appended to defaults
 * 
 * -----------------------------------------------------------------------------
 * EXAMPLES
 * -----------------------------------------------------------------------------
 * 
 * HTML:
 * <!-- Implicit Labels -->
 * <label>
 * 		<input name="implicitRadioGroup" type="radio" />
 * 		Option A
 * </label>
 * <label>
 * 		<input name="implicitRadioGroup" type="radio" />
 * 		Option B
 * </label>
 * 		
 * <!-- Explicit Labels -->
 * <input type="checkbox" name="explicitCheckA" id="explicitCheckA" />
 * <label for="explicitCheckA">Checkbox A (unchecked)</label>
 * 
 * 
 * Javascript:
 * $('input[type="checkbox"]').checkbox();
 * $('input[type="radio"]').checkbox();
 * 
 * -----------------------------------------------------------------------------
 * TODO LIST
 * -----------------------------------------------------------------------------
 * 
 * 1. Test "disabled" attribute logic in all browsers.
 * 
 */

(function ($) {
	
	$.fn.checkbox = function (options) {
	  
		// Build main options before element iteration
		var opts = $.extend({}, $.fn.checkbox.defaults, options);
		var $this = $(this);
		
		/**
		 * Replace a checkbox
		 * @param {Object} checkbox
		 */
		function replace(checkbox) {
			
			// Add fake styled checkbox
			var replacement = $('<span/>');
			replacement.addClass(opts.styleClass);
			replacement.attr('for', checkbox.attr('id'));
			
			// Hide original checkbox
			// Position it offstage so that it can still receive focus events
			checkbox.css({
				'position': 'absolute',
				'left': '-9999px'
			});
			
			// If there is a checkbox specific class name, add it
			if (opts.extraClassName) {
				replacement.addClass(opts.extraClassName);
			}
			
			// Init replacement with current value 
			if (checkbox.attr('checked')) {
				replacement.addClass(opts.checkedStyleClass);
			}
			
			// Set click targets for labels depending on whether they are 
			// implicit (the label element wraps the input element) or 
			// explicit (the label has a "for" attribute bound to the "id" 
			// attribute of the input)
			var clickTarget;
			var closetLogicalParent;
			if (checkbox.parent('label').length > 0) {
				// found implicit label
				clickTarget = checkbox.parent('label');
			}
			else {
				//check for explicit label
				if (checkbox.parents('fieldset').length > 0) {
					closetLogicalParent = 'fieldset';
				}
				else if (checkbox.parents('form').length > 0) {
					closetLogicalParent = 'form';
				}
				else {
					closetLogicalParent = 'div';
				}
				
				// check for explicit label
				var label = $(checkbox).closest( closetLogicalParent ).find('*[for="' + checkbox.attr('id') + '"]');
				
				// has label
				if( label.length ) {
					
					// check if label should
					// be inside of replacement
					if( opts.labelInside ) {
						
						// insert label into replacement
						label.appendTo( replacement );
					} 
						
					// add click event on the label as well
					label.click(function (e) {
						e.stopImmediatePropagation();
						e.preventDefault();
						clickListener( replacement, checkbox);
						return false;
					});
				}

				// set replacement as a click target
				clickTarget = $(replacement);	
			}
			
			// set click event on the target
			clickTarget.click(function (e) {
				e.stopImmediatePropagation();
				e.preventDefault();
				clickListener( replacement, checkbox);
				return false;
			});	
			
			
			/**
			 * Perform normal behavior if input was somehow clicked
			 * @param {Event} e - Mouse event object
			 */
			checkbox.click(function(e) {
				e.stopImmediatePropagation();
			});
			
			/**
			 * Add change listener to original checkbox - this triggers the change of style
			 * @param {Event} e - Change event object
			 */
			checkbox.change(function (e) {
				
                // update skinned replacements on all checkboxes or radio btns in group
                var selector = $(e.target).parents('form').find('input[name="' + checkbox.attr('name') + '"]');
                
                $(selector).each(function(i, cb){
                    var skinned = $(cb).next('span');
                    if ($(cb).attr('checked')){
                        skinned.addClass(opts.checkedStyleClass);
                    }
                    else {
                        skinned.removeClass(opts.checkedStyleClass);
                    }
                });
				
			});
			
			// listens to validation classess on the
			// input field, fired by the validation plugin
			checkbox.bind( "classChanged",  function() {
																
				var $this = $(this);
					
				// if input has invalid class
				// it should show error state
				$this.siblings( "." + opts.styleClass ).toggleClass( opts.errorClass, $this.hasClass("invalid") );

			});		
			
			// add to the dom
			checkbox.after(replacement);
			
		}	
		
		/**
		 * Updates the actual HTML element and gives focus to the replacement
		 * @param {HTMLElement} replacement - The skinned span element
		 * @param {HTMLElement} checkbox - The checkbox or radio element to trigger
		 */
		function clickListener(replacement, checkbox) {
			
			var notDisabled			= checkbox.attr('disabled') === false;
			var notSelectedRadio	= true;
			
			if ((checkbox.attr('type') === 'radio') && (checkbox.attr('checked') === true)) {
				notSelectedRadio = false;
			}
			
			// Ignore clicks if checkbox is disabled or is a radio button that 
			// is already selected
			if (notDisabled && notSelectedRadio) {
				toggleCheckbox(checkbox);
				checkbox.change();
				replacement.focus();
			}
			
		}
		
		/**
		 * Updates the checkbox's value
		 * @param {HTMLElement} checkbox - The checkbox or radio element to trigger
		 */
		function toggleCheckbox(checkbox) {
			if (checkbox.attr('checked')) {
				//checkbox.attr('checked', false);
				checkbox.removeAttr('checked');
			} 
			else {
				checkbox.attr('checked', 'true');
			}
		}
		
		// Iterate and reformat each matched element
		return this.each(function () {
			var checkbox = $(this);	
			replace(checkbox, opts);
		});
		
	};
	
	// Expose plugin defaults
	$.fn.checkbox.defaults = {
		styleClass: 'styledCheckbox',
		checkedStyleClass: 'styledCheckboxChecked',
		errorClass: "styledCheckboxError",
		extraClassName: null,
		labelInside: false
	};
	
})(jQuery);