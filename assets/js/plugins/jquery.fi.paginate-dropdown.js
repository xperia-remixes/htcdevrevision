/**
 * jQuery Fi Paginate Dropdown Component
 * 
 * @copyright Fantasty Interactive
 * Replaces the browser's default select element with a component that can be 
 * skinned with greater control.
 * 
 * This component is based on the Fi DropDown Component ( jquery.fi.dropdown.js )
 * 
 * @author Hjortur Elvar Hilmarsson ( Fantasy Interactive )
 * 
 * @version 0.1 Plugin created
 * @version 0.2 Width added as a optonal parameter
 * @version 0.3 Validaton classess added to plugin
 * 		
 * 
 * @uses 			$.fn.equals		To help compare DOM elements
 * 
 * 
 * -----------------------------------------------------------------------------
 * EXAMPLE
 * -----------------------------------------------------------------------------
 * 
 * HTML:
 * <select>
 * 		<option value="opt1">Option #1</option>
 * 		<option value="opt2">Option #2</option>
 * 		<option value="opt3">Option #3</option>
 * 		<option value="opt4" selected="selected">Option #4</option>
 * 		<option value="opt5">Option #5</option>
 * </select>
 * 
 * Javascript (Simple):
 * $('select').paginateDropDown();
 * 
 * 
 * Javascript (With options and change event):
 * $('select').paginateDropDown({ add the options here }).change(function() {
 * 		// do something here when the value changes 
 * });
 *
 * -----------------------------------------------------------------------------
 * OPTIONS
 * -----------------------------------------------------------------------------
 * 
 * 1. {String}		extraClassName		Class to apply styles to a specific dropdown in a group that also needs the same class as rest of group
 * 
 * -----------------------------------------------------------------------------
 * TODO LIST
 * -----------------------------------------------------------------------------
 *   
 * 1. Consider implications of using the <optgroup> tag (handle either by using 
 *    nested lists or use the find() method instead of children() when getting 
 *    <option> elements)
 * 
 */


(function( $ ){

  $.fn.paginateDropDown = function( options ) {  

	 $.fn.paginateDropDown.defaults = {
			extraClassName: null,
			itemsPerPage: 7,
			extraPadding: 65,
			width: "auto",
			errorClass: "p-dropdown-error",
			successClass: "p-dropdown-success"
	};
	 
	// extend defaults
	var settings = $.extend( $.fn.paginateDropDown.defaults, options );   
	
	// constants
	var STATE = { CLOSED: 'closed', OPEN: 'open' };
	var DIRECTION = { UP: 'up', DOWN: 'down' };
	var KEY = { BACKSPACE: 8, DELETE: 46, DOWN: 40, END: 35, ENTER: 13, ESCAPE: 27, HOME: 36, LEFT: 37, PAGE_DOWN: 34, PAGE_UP: 33, RIGHT: 39, TAB: 9, UP: 38 };
	var SLOW_SPEED = 100;
	var FAST_SPEED = 50;
	var SCROLL_INCREMENT = 3;
	  
    return this.each(function() { 
    	    	    	
    	// jQuery elements
    	var instance = $(this), container, component, button, label, listWrapper, upLink, paginateDown, slidingWrapper, list;
    	
    	// Local vars
    	var itemCount = 0, listPosition = 0, itemHeight = 0, minPosition = 0, maxPosition = 0, itemWidth = 0, itemIndex = 0, selectedIndex = 0, state = STATE.CLOSED;
     	
    	/**
		 * Initializes the component
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var init = function() {
    		
    	
    		
    		// Create new HTML
			container		= $('<div class="p-dropdown"><div><div class="p-dropdown-button"><span class="p-dropdown-label"><span></span></span></div><div class="p-dropdown-list"><div class="p-dropdown-up"><span><a>Up</a></span></div><div class="p-dropdown-wrapper"><ul></ul></div><div class="p-dropdown-down"><span><a>Down</a></span></div></div></div></div>');
			
			// Define subcomponents
			component		= container.children('div'); //.addClass(options.className);
			button			= component.children('div.p-dropdown-button');
			label			= button.children('span.p-dropdown-label').children('span');
			listWrapper		= component.children('div.p-dropdown-list');
			upLink			= component.find('.p-dropdown-up');
			downLink		= component.find('.p-dropdown-down');
			slidingWrapper	= listWrapper.children('.p-dropdown-wrapper').css("overflow", "hidden").css("position", "relative");
			list			= slidingWrapper.children('ul').css("display", "block").css("position", "absolute").css("top", "0");
				
			// Add extra class if it exists
			if (settings.extraClassName) {
				container.children('div').addClass(options.extraClassName);
			}
						
			// Add options to new list element
			$('option', instance).each(function (i) {
				var li = $('<li><div><span>' + $(this).html() + '</span></div></li>');
				li.find('span').addClass($(this).data('class'));
				list.append(li);
			});
			
			// set item count
    		itemCount = list.find("li").length;
			
			// Hide pagination if only one page		
			if( itemCount <= settings.itemsPerPage ) {
				
				// hide up/down buttons
				upLink.hide();
				downLink.hide();
				
				// Add helper classes for easier CSS styling
				list.children('li:first').addClass('p-dropdown-first');
				list.children('li:last').addClass('p-dropdown-last');
			}
			
			
			// copy tabindex from source
			// select box
			if( instance.attr("tabindex") ) {
				button.attr("tabindex", instance.attr("tabindex") );
			}
			
			// hide select box 
			// and show this component
			instance.hide();
			container.insertAfter( instance );
			
			// set default values
			listWrapper.show();
			itemHeight = list.find("li").first().outerHeight( true );
			itemWidth = (settings.width === "auto") ? ( list.find("li").first().outerWidth( true ) + settings.extraPadding ) : settings.width;						
			
			// calculate max position
			maxPosition = (itemHeight * (itemCount - settings.itemsPerPage));   
			
			// set width of container			
			container.width( itemWidth  );
			list.width( itemWidth );
			
			paginateButtonPointerWidth = upLink.find("a").width();
			listWrapper.hide();
			
			// center align up/down buttons
			var centerPosition = ( (itemWidth / 2 ) - ( paginateButtonPointerWidth / 2 ) );
			upLink.find("a").css("left", centerPosition + "px");
			downLink.find("a").css("left", centerPosition + "px");
						
			// height of wrapper
			var wrapperHeight = Math.min((itemHeight * settings.itemsPerPage), (itemCount * itemHeight));
			slidingWrapper.height( wrapperHeight - 1 );
			
			// set height of list
			list.height( itemHeight * itemCount);
				
			// init selection
			initSelectedItem();
			
			// display button states
			displayPaginateButtonStates();
			
			// register events
			registerEvents();
			registerKeyboardEvents();
			
			// listens to validation classess on the
			// input field, fired by the validation plugin
			instance.bind( "classChanged",  function() {
				
				var $this = $(this);
								
				// if input has invalid class
				// it should show error state
				$this.siblings( ".p-dropdown" ).toggleClass( settings.errorClass, $this.hasClass("invalid") );

			});
    	};
    	
    	/**
		 * Helper function to check if there is 
		 * previous item in the list
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var hasPrevItem = function( ) {
    		return itemIndex > 0;
    	};
    	
    	/**
		 * Helper function to check if there is 
		 * next item in the list
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var hasNextItem = function() {
    		
    		var pageSize = Math.min( settings.itemsPerPage, itemCount );
    		
    		return itemCount > (itemIndex + pageSize + 1);
    	};
    	
    	/**
		 * Helper function to check if there is 
		 * previous item to select in the list
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var hasPrevItemToSelect = function( ) {
    		return selectedIndex > 0;
    	};
    	
    	/**
		 * Helper function to check if there is 
		 * a next item to select in the list
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var hasNextItemToSelect = function() {
    		return itemCount > (selectedIndex + 1);
    	};
    	 
    	/**
		 * Resets the index of the list
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var setIndex = function() {
    		
    		// calculate index 
    		itemIndex = listPosition / itemHeight;   	
    	
    	};
    	
    	/**
		 * Sets the list position variable
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var setListPosition = function() {
        	
    		// stop animation
    		list.stop( true, false );
    		
    		// get current list position
    		listPosition = -list.position().top;
    		
    		setIndex();	
    	};
    	
    	/**
		 *  Selects item in the DropDown 
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var selectItem = function() {
    		
    		// set selected item in list 
    		var selectedItem = $(list.children("li")[ selectedIndex ])
    		label.text( selectedItem.text() );
    		
    		// copy label styleclass from item 
    		label.attr('class', selectedItem.find('span').attr('class'));

    		// add selected class
    		list.children('li').removeClass("selected");
    		selectedItem.addClass('selected');    
    		
    		// update source instance
    		instance.attr("selectedIndex", selectedIndex);
            instance.trigger("change");

    	};
    	
    	
    	/**
		 * Updates list position depending on 
		 * the selected item
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var initSelectionPosition = function( ) {
        	
    		setListPosition();
    		
    		// make position display in list
    		if( settings.itemsPerPage > selectedIndex ) {
    			list.css("top", selectedIndex);
    		} 
    		else {
    			list.css("top", ((selectedIndex - settings.itemsPerPage + 1) * -itemHeight) );
    		}
    	};
    	
    	/**
		 * Updates list position depending on 
		 * the selected item direction
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var setSelectionPosition = function( direction ) {
        	
    		setListPosition();
    		
    		// set down as default
    		if(!direction) {
    			direction = DIRECTION.DOWN;
    		}
    		
    		// make position display in list
    		if( direction === DIRECTION.UP && (selectedIndex+1) === itemIndex) {
    			list.css("top", (selectedIndex * -itemHeight) );
    		}
    		else if( direction === DIRECTION.DOWN && (selectedIndex-settings.itemsPerPage) === itemIndex) {
    			list.css("top", ((selectedIndex - settings.itemsPerPage + 1) * -itemHeight) );
    		}
    	};
    	
    	
    	/**
		 * Initialize selection in the list
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var initSelectedItem = function() {
    		
    		// set default value
			selectedOption	= instance.find(':selected');
				
			// if selected option is not set
			// selected the first option
			if(!selectedOption) {
				selectedOption = instance.find("option").first().attr("selected", "selected");
			}
			
			selectedIndex = selectedOption.index();
			selectItem();
			initSelectionPosition();
    	};
    	
    	/**
		 * Opens the Drop Down
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var open = function() {
    		
    	   $(".p-dropdown").removeClass("open");	
            $(".p-dropdown-list").hide();
    		container.addClass("open");
    		
    		if($.support.opacity) {
    			listWrapper.fadeIn(100);
    		} else {
    			listWrapper.show();
    		}
    		
			state = STATE.OPEN;
			
			StartMouseWheel();
    	};
    	
    	/**
		 * Closes the Drop Down
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var close = function() {
    		
    		listWrapper.hide();
    		container.removeClass("open");
			state = STATE.CLOSED;
    	
			StopMouseWheel();
    	};
    	
    	
    	/**
		 * Applies the correct state to the up & down
		 * buttons when user scrolls the list
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var displayPaginateButtonStates = function() {
  		   
    		if( !hasPrevItem() ) {
    			upLink.addClass("p-dropdown-up-disabled");
    		} else {
    			upLink.removeClass("p-dropdown-up-disabled");
    		}
    		
    		if( !hasNextItem() ) {
    			downLink.addClass("p-dropdown-down-disabled");
    		} else {
    			downLink.removeClass("p-dropdown-down-disabled");
    		}
    	};
    	
    	/**
		 * Calculates the position of the previous item,
		 * used to adjust the list when user is 
		 * scrolling up
		 * 
		 * @author Hjörtur Hilmarsson
		 */    	
    	var calcPreviousItemListPositon = function() {
    		
    		setListPosition();
    		
    		// check if needs to be adjusted 
			var modulus = listPosition % itemHeight;
			
			// only adjust if necessary
			if( modulus > 0 )  {
				
				// calculate next list position
				listPosition  = listPosition - modulus;
				
				// calculate index
				itemIndex = listPosition / itemHeight;				
			}
    	};
    	
    	/**
		 * Calculates the position of the next item,
		 * used to adjust the list when user is 
		 * scrolling down
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var calcNextItemListPositon = function() {
    		
    		setListPosition();
    		
    		// check if needs to be adjusted 
			var modulus = listPosition % itemHeight;
			
			// only adjust if necessary
			if( modulus > 0 )  {
				
				// calculate previous list position
				listPosition  = listPosition + (itemHeight - modulus);
				
				// calculate index
				itemIndex = listPosition / itemHeight;
			}	
    	};
    	
    	/**
		 * Scrolls the list upwards
		 * 
		 * @author Hjörtur Hilmarsson
		 */    	
    	var scrollUp = function( animationSpeed, callback ) {
    		
    		setListPosition();    		
    		
    		// if enough space
    		if( hasPrevItem() ) {
    			
    			// get number of items above
    			// current item
    			var itemsAbove = itemIndex;
    			
    			// animate
    			list.animate( { top: minPosition }, ( animationSpeed * itemsAbove ), callback);
    		} 
    		
    		displayPaginateButtonStates();
    		
    	};
    	
    	/**
		 * Scrolls the list downwards
		 * 
		 * @author Hjörtur Hilmarsson
		 */    
    	var scrollDown = function( animationSpeed, callback ) {
    		
    		setListPosition();    		
    		
    		// if there are items left in the list
    		if( hasNextItem() ) {
    		
    			// get number of items 
        		// after current item
        		var itemsAfter = itemCount - (itemIndex + settings.itemsPerPage);
    			
        		// animate
    			list.animate( { top: -maxPosition }, ( animationSpeed * itemsAfter ), callback);
    		}
    		
			displayPaginateButtonStates();
    	};
    	
    	/**
		 * Stop scrolling and adjust 
		 * to previous item in the list	
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var stopScrollUp = function() {
    		
    		// adjust to previous item in the list
    		calcPreviousItemListPositon();
    		list.animate( { top: -listPosition }, SLOW_SPEED, function() {} );
			
    		displayPaginateButtonStates();
    	};
    	
    	/**
		 * Stop scrolling and adjust 
		 * to next item in the list	
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var stopScrollDown = function() {
    		
    		// adjust to next item in the list
    		calcNextItemListPositon();
			list.animate( { top: -listPosition }, SLOW_SPEED, function() {});
			
			displayPaginateButtonStates();
    		
    	};
    	
    	/**
		 * Paginates whole page up when user
		 * clicks the up button
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var paginateUp = function() {
    		
    		calcPreviousItemListPositon();
    		
    		// if enough space
    		if( hasPrevItem() ) {
    			
    			var position = listPosition - (itemHeight * settings.itemsPerPage);
    			position = Math.max( position, 0 );
    			    			
    			// animate
    			list.animate( { top: -position }, FAST_SPEED, function() {
    				scrollUp( SLOW_SPEED );
    			});    
    			
    			displayPaginateButtonStates();
    		}
    		
    		displayPaginateButtonStates();
    	};
    	
    	/**
		 * Paginates whole page down when user
		 * clicks the down button
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var paginateDown = function() {   		  

    		calcNextItemListPositon();
		    		
    		// if there are items left in the list
    		if( hasNextItem() ) {
    		
    			// items per next page
    			var nItemsPerNextPage =  itemCount - (itemIndex + settings.itemsPerPage);
    			
    			// if items are more than one page,
    			// make it only move one page forward
    			if(nItemsPerNextPage > settings.itemsPerPage) {
    				nItemsPerNextPage = settings.itemsPerPage;
    			}
    			
    			// increase position by one page
    			var position = listPosition + (itemHeight * nItemsPerNextPage);
    			
    			// animate
    			list.animate( { top: -position }, FAST_SPEED, function() {
    				scrollDown( SLOW_SPEED );
    			});	
    		} 
    		
    		displayPaginateButtonStates();
    	};
    	
    	var prev = function( ) {
    		
    		setListPosition();    		
    		
    		if( hasPrevItem() ) {
    		
    			// increment or goto first item
    			itemIndex -= Math.min(SCROLL_INCREMENT, itemIndex);

    			// increase index / position
    			listPosition = itemIndex * itemHeight;
    			
    			// animate
    			list.animate( { top: -listPosition }, FAST_SPEED, function() {} );
    			
    		}    		
    		
    		displayPaginateButtonStates();
    	};
    	
    	
    	var next = function( ) {
    		
    		setListPosition();    		
    		 
    		if( hasNextItem() ) {
        		
    			itemIndex += Math.min(SCROLL_INCREMENT, (itemCount - (itemIndex + settings.itemsPerPage)));
    			
    			// increase index / position
    			listPosition = itemIndex * itemHeight;
    			
    			// animate
    			list.animate( { top: -listPosition }, FAST_SPEED, function() {} );
    			
    		}    		

    		displayPaginateButtonStates();
    	};
    	
    	
    	/**
		 * Registers all events for the Drop Down
		 * component
		 * 
		 * @author Hjörtur Hilmarsson
		 */
    	var registerEvents = function() {
    		
    		// set up button hover event
    		upLink.hover(function( event ) {
    			
    			event.stopPropagation();
    			
    			upLink.addClass("p-dropdown-up-hover");
    			scrollUp( SLOW_SPEED );
    			
    			
			
    		}, function( event ) {
    		
    			event.stopPropagation();
    			
				upLink.removeClass("p-dropdown-up-hover");
				stopScrollUp();
				
				
			});
			
    		// set down button  hover event
			downLink.hover(function( event ) {
				
				event.stopPropagation();
				
				downLink.addClass("p-dropdown-down-hover");
				scrollDown( SLOW_SPEED );
				
				

			}, function( event ) {
				
				event.stopPropagation();
				
				downLink.removeClass("p-dropdown-down-hover");
				stopScrollDown();
				
    		});
			
			// set press event for the up button 
			upLink.mousedown(function( event ) {
				
				event.stopPropagation();
				
				scrollUp( FAST_SPEED, function() {
					scrollUp( SLOW_SPEED );
				} );
				
			});

			// set press event for the down button 
			downLink.mousedown(function( event ) {
				
				event.stopPropagation();
				
				scrollDown( FAST_SPEED, function() {
					scrollDown( SLOW_SPEED );
				} );
			});
			
			// set click event for the up button 
			upLink.click(function( event ) {
				
				event.stopPropagation();
				
				paginateUp();
			});

			// set click event for the down button 
			downLink.click(function( event ) {
				
				event.stopPropagation();
				
				paginateDown();
				
			});
					
			// set item click event 
			list.children('li').click(function(event) {
				event.stopPropagation();
				
				// set selected item
	    		selectedIndex = $(this).index();
				selectItem();
				close();
			});
			
			// set click event on the main button
			button.click(function(event) {
				
				event.stopPropagation();
				//button.focus();
				
				if(state === STATE.CLOSED) {
					open();
				} else {
					close();
				}
			});
			
			
			 $('body').click(function(event) {
				 
				 if(state === STATE.OPEN) {
					 close();
				 }
				 
			 });
			 
			 container.click(function(event){
			     //event.stopPropagation();
			 });
    	};
    	
    	
    	/**
		 * Registers all keyboard events for the 
		 * Drop Down component
		 * 
		 * @author Hjörtur Hilmarsson
		 */
        var registerKeyboardEvents = function() {

            $(document).keypress(function (event) {
                
             	var key = event.keyCode || event.which;
             	
             	// Enter key pressed and dd is open
                if (key === KEY.ENTER && state === STATE.OPEN) {
    	    		
                	// set index
                	selectedIndex = list.children('li.selected').first().index();
                	selectItem( selectedIndex );
                	
                	close();
                }
                // Up key pressed
                else if (key === KEY.UP) { // && button.is(":focus")
                	event.preventDefault();
            		
                	if( hasPrevItemToSelect() ) {
                		selectedIndex -= 1;
    					selectItem();
    					setSelectionPosition( DIRECTION.UP );
                	}
                }
				// Down key pressed
				else if (key === KEY.DOWN) { // && button.is(":focus")
					
					event.preventDefault();
					
					if( hasNextItemToSelect() ) {
						selectedIndex += 1;
						selectItem();
						setSelectionPosition( DIRECTION.DOWN );
					}
				}
                // Page up pressed
				else if (key === KEY.PAGE_UP) { // && button.is(":focus")
					
					event.preventDefault();
					paginateUp();
						
				}
                // Page down pressed
				else if (key === KEY.PAGE_DOWN) { // && button.is(":focus")
					
					event.preventDefault();
					paginateDown();
						
				}
				// Escape key pressed
				else if (key === KEY.ESCAPE) {
					event.preventDefault();
					close(); 
				}
            });
        };
        
        /**
		 * Starts up mouse wheel scrolling, this will disable
		 * mouse wheel usage for scrolling the browser window.
		 * 
		 * @author Hakim Elhattab
		 */
		function StartMouseWheel (event) {
			
			if (window.addEventListener) {
				
				if ($.browser.safari) {
					// Safari / Chrome
					window.addEventListener('mousewheel', MouseWheel, false);
					
				}
				else {
					// Mozilla
					window.addEventListener('DOMMouseScroll', MouseWheel, false);
				}
			}
			else {
				// IE
				window.mousewheel = document.mousewheel = MouseWheel;
			}
			
		}
		
		/**
		 * Stops the mouse wheel scrolling by detaching all
		 * event hooks.
		 * 
		 * @author Hakim Elhattab
		 */
		function StopMouseWheel (event) {
						
			
			if (window.addEventListener) {
				
				if ($.browser.safari) {
					// Safari / Chrome
					window.removeEventListener('mousewheel', MouseWheel, false);
				}
				else {
					// Mozilla
					window.removeEventListener('DOMMouseScroll', MouseWheel, false);
				}
				
			}
			else {
				// IE
				window.onmousewheel = document.onmousewheel = null;
			}
		}
		
		/**
		 * Handles the Mouse Wheel / Scroll event, while this
		 * listener is active it will prevent default browser
		 * mouse wheel behavior.
		 * 
		 * Cross browser delta calculation courtesy of http://adomas.org/javascript-mouse-wheel/.
		 * 
		 * @author Hakim Elhattab
		 */
		function MouseWheel (event) {
			
			var delta = 0;
			
			// For IE.
			if (!event) {
				event = window.event;
			}
			
			// IE/Opera.
			if (event.wheelDelta) { 
				delta = event.wheelDelta / 120;
				
				if (window.opera) {
					delta = -delta;
				}
			}
			
			// In Mozilla, sign of delta is different than in IE. Also, delta is multiple of 3.
			if (event.detail) {
				delta = -event.detail/3;
			}
			
			// If delta is nonzero, handle it. Basically, delta is now positive if wheel was scrolled up,
			// and negative, if wheel was scrolled down.
			if (delta) {
				
				if(delta > 0) {
					prev();
				} else {
					next();
				}
			}
			
			// Prevent default mouse wheel functionality
			if(event.stopPropagation) event.stopPropagation();
			if(event.preventDefault) event.preventDefault();
			if(event.returnValue) event.returnValue = false;
			
			return false;
		}
		  	
    	
    	// initialize
        // component
    	init();

    });

  };
})( jQuery );

