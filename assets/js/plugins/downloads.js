
    $(function() { // document.ready()
        // Style dropdowns
        $('#downloads-container select').selectmenu();

        // Style 'find files' button'
        $('#downloads-container input:submit').button({
            buttonClass: "green-button"
        });

        $('#downloads-container input[title]').bind({
            focus: function(){
                var $el = $(this);

                if ( $el.val() == $el.attr('title') ) $el.val(null);
            },
            blur: function(){
                var $el = $(this);

                if ( !$el.val() ) $el.val($el.attr('title'));
            }
        }).blur();

        // Style radio buttons
        $('#downloads-container input:radio').customInput();

        $('.pagination_links').attr('action', function( _, action){
            return action.replace('https', 'http');
        });

    }); 

