/**
 * HTC.com Global Javascript 
 * 
 * - To be included on every page on HTC.com
 * - Contains instantiation of the HTC global object 
 * - Contains helper functions for components 
 * 
 * @author Hjörtur Hilmarsson (Fantasy Interactive)
 * @author Filip Michalowski (Fantasy Interactive)
 * @version 0.1
 * 
 * @uses js/jquery-1.5.js
 * @uses js/jquery.fi.ui.inputlabel.js
 * 
 * @method
 * getLabelInputValue();
 * - Helper functions to get values from inputLabels
 * 
 * @method
 * toggleCheckboxGroupAllState()
 * -  Toggles check states in a checkbox group
 *
 * @method
 * setCookie();
 * - Stores value in a cookie
 * 
 * @method
 * getCookie();
 * - Gets value from a cookie
 * 
 * @method
 * getUrlParameterValue();
 * - Helper function to get url parameter value
 * 
 * @method
 * addToArray();
 * - Adds object to array
 * 
 * @method
 * removeFromArray();
 * - Removes object from array
 * 
 * @method
 * hasInArray();
 * - Checks if object exists in a array
 * 
 * @method
 * browserSupportsProperty();
 * - Checks if the browser supports a specific CSS property
 * 
 * @method
 * isIE()
 * - Tests if the browser is IE
 * 
 * @method
 * forceRedraw()
 * - Force IE browser to redraw the page
 * 
 */

/*JSLint (http://www.jslint.com/)*/
/*global HTC: true, jQuery: true  */ 


/**
 * Registers the Global HTC namespace
 * 
 * @author Hjörtur Hilmarsson
 *
 */
HTC = (function ( $ ) {

	var api = {};
	
	//Used so that we don't know the google maps api more than once
	var googleMapsLoaded 		= false;
	
	//Stores the callback function that will be executed when 
	//the maps are loaded 
	var googleMapsAPICallback 	= null;
	
	// global site version
	api.version = $('html').attr('data-site-version') || 0;
	
	// site language
	api.lang = $('html').attr('lang') || "en";
	
	
	// Add on transitions to the doc
	$('#doc').addClass('transitionable');




	// page name (used for tracking)
	api.getPageName = function () {
		return typeof(lsPageName )!="undefined" ? lsPageName  : "undefined";
	}
	
	// tracking account id (used for tracking)
	api.getTrackingAccount = function () {
		return typeof(s_account)!="undefined" ? s_account : "undefined";
	}

	// omniture tracking
	api.trackEvent = function (strEvent) {
		
		if (typeof(s) !== 'undefined' && typeof(lsHier1) !== 'undefined') {

	 	//	s.linkTrackVars		='events';
			s.linkTrackVars		='events,pageName,channel,hier1';
			s.linkTrackEvents	='event1';
			s.pageName 			= lsPageName + ': ' + strEvent;
			// s.channel 		set by CMS
			s.hier1 			= lsHier1 + '|' + strEvent;
			s.linkTrackEvents	='event1';
			s.t();

			console.log('tracked click', 'channel:', s.channel, 'pageName:', s.pageName, 'heir1:', s.hier1);
		}
	}




	/**
	 * This is a helper functions to get value 
	 * from inputLabel boxes without getting
	 * the default value 
	 * 
	 * @author Hjortur Hilmarsson
	 *
	 */
	api.getLabelInputValue = function( input ) {
		
		// get label value
		var labelValue = $('label[for='+input.attr('id')+']').text();
		
		// get value
		var value = input.val();
		var placeholder = input.attr('placeholder');
		
		// check for default (placeholder class)
		if(input.hasClass('default')) {
			return "";
		} else if((jQuery.trim( value ) !== jQuery.trim( labelValue )) || (jQuery.trim(value) !== jQuery.trim(placeholder))) {
			// return value if not 
			// the same as label value or placeholder attribute
			return value;
		} else {
			return "";
		}
	};
	
	
	/**
	 * 
	 * Toggles check states in a checkbox group
	 * - If "all" is checked, uncheck all other in group
	 * - If other is checked, uncheck the all checkbox
	 * 
	 * @author Hjortur Elvar Hilmarsson
	 * 
	 * @param {jQuery Object} Checkbox input
	 * @param {jQuery Object} Component context
	 * @param {string} The "all" value for the checkbox group
	 * 
	 **/
	api.toggleCheckboxGroupAllState = function( $checkbox, $context, sAllValue ) {
		
		// check if is checkbox and is checked
		if( $checkbox.is("input[type=checkbox]") && $checkbox.is(":checked") ) {

			// get checkbox group
			var $checkboxGroup = $("input[name="+ $checkbox.attr("name") +"]", $context) ;
			
			// if value is all
			if( $checkbox.val() === sAllValue ) {
				// uncheck all except this one
				$checkboxGroup.not( $checkbox ).attr("checked", false).trigger("change");					
			} else {
				// uncheck the one with the all value
				$checkboxGroup.filter("[value="+ sAllValue +"]").attr("checked", false).trigger("change");
			}	
		}
	};
	
	/**
	 * Sets a cookie value
	 * 
	 * @author Hjörtur Hilmarsson
	 *
	 */
	api.setCookie = function(name,value,days) {
		if (days) {
			var date = new Date();
			date.setTime(date.getTime()+(days*24*60*60*1000));
			var expires = "; expires="+date.toGMTString();
		}
		else var expires = "";
		document.cookie = name+"="+value+expires+"; path=/";
	}

	/**
	 * Gets a cookie value
	 * 
	 * @author Hjörtur Hilmarsson
	 *
	 */
	api.getCookie =  function(name) {
		var nameEQ = name + "=";
		var ca = document.cookie.split(';');
		for(var i=0;i < ca.length;i++) {
			var c = ca[i];
			while (c.charAt(0)==' ') c = c.substring(1,c.length);
			if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length,c.length);
		}
		return null;
	}
	
	/**
	 * Helper function to get parameter
	 * value from the request url
	 * 
	 * @author Hjörtur Hilmarsson
	 *
	 */
	api.getUrlParameterValue = function( key )  {
	 
	  var regex = new RegExp( "[\\?&]"+key+"=([^&#]*)" );
	  var tmpURL = window.location.href;
	  var results = regex.exec( tmpURL );
	 
	  if( results == null )
	    return "";
	  else
	    return results[1];
	}


	/**
	 * Adds object to array
	 * 
	 * @author Hjörtur Hilmarsson
	 **/
	api.addToArray = function( array, object ) {

		array.push(object);
		
	};	

	/**
	 * Removes object from array
	 * 
	 * @author Hjörtur Hilmarsson
	 **/
	api.removeFromArray = function( array, object ) {

		var i;
		for( i = 0; i < array.length; i++ ) {
			if(array[i] === object) {
				array.splice(i, 1);
			}
		}
	};

	/**
	 * Checks if object exists inside array
	 * 
	 * @author Hjörtur Hilmarsson
	 **/
	api.hasInArray = function( array, object ) {

		var i;
		for( i = 0; i < array.length; i++ ) {
			if(array[i] === object) {
				return true;
			}
		}
		
		return false;
	};
	
	/**
	 * Checks if array is empty
	 * 
	 * @author Hjörtur Hilmarsson
	 **/
	api.hasAnyInArray = function( array ) {
		
		return (array.length > 0)
		
	};
	
	/**
	 * Checks if the browser supports a specific
	 * CSS property. Note: properties should
	 * be passed in the JS style, not CSS style
	 * so BorderRadius not border-radius
	 * 
	 * @param {String} The property to check
	 */
	api.browserSupportsProperty = function(prop)
	{		
		var div 		= document.createElement('div'),
			vendors 	= 'Khtml Ms O Moz Webkit'.split(' '),
			len 		= vendors.length,
			supported	= false;
	
		// FIXME must improve this check
		// 'BorderRadius' won't work on FF4 but 'borderRadius' will
		prop = prop.replace(/^[A-Z]/, function(val) {
			return val.toLowerCase();
		});

		if (prop in div.style) {
			supported = true;
		}

		prop = prop.replace(/^[a-z]/, function(val) {
			return val.toUpperCase();
		});
		
		while(len--) {
			if ( vendors[len] + prop in div.style ) {
				supported = true;
				break;
			}
		}
		
		return supported;
	}
	
	/**
	 * Tests for the browser being IE
	 * 
	 * @param {Number} An extra parameter to determine if it's a specific version of IE
	 */
	api.isIE = function(ver) {
		
		var isIE = $.browser.msie;
		if(parseInt(ver)) {
			isIE = isIE && ($.browser.version.substr(0,1) == ver);
		}
		return isIE;
	}
	
	/**
	 * Loads the google maps api
	 * 
	 * @param {Object} callback	The function that will be executed after the google maps api is loaded
	 */
	api.loadGoogleMaps = function(callback) {
		
		googleMapsAPICallback = callback;
		
		if (googleMapsLoaded == false) {
			
			googleMapsLoaded = true;	
					
			$.getScript("http://maps.google.com/maps/api/js?sensor=true&async=2&callback=HTC.mapsAPILoaded",function(){});
			
		} else {
			
			api.mapsAPILoaded();
				
		}
		
	}
	
	api.mapsAPILoaded = function(){					
		eval(googleMapsAPICallback)();	
	}	
	
	/**
	 * Force IE browser to redraw the page
	 */
	api.forceRedraw = function() {
		$("body").css("zoom","1").css("zoom",null);
	}

	/**
	 * This function is called to resize the iFrame on the
	 * page to the correct size depending on the content
	 * 
	 * @author Hjörtur Hilmarsson 
	 * 
	 */
	api.resizeIframe = function( height ) {
		
		// remove margin from the content, we wan´t to have a margin
		// inside the iframe
		$("#content").css("padding-bottom", "0");
		
		// set the height of the iFrame
		$("iframe").attr( "height", height ).css("height", height ); //.css("padding-bottom", INVERSTOR_BOTTOM_MARGIN + "px ");
	};

	/**
     *
	 * The function that handles the click on the learn more button in each overlay
     *
     * @param {Object} e        The event object
     */
    api.redirectToReference = function(e) {

        top.location.href = $(this).attr('href');           
        e.preventDefault();
        
    };
		
	return api;
	
}( jQuery ));
