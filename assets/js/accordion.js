/* Learning-path accordions and answer toggles (needs jQuery). */
$(document).on("click", "div.head" , function() {
    $(this).toggleClass('active');
    $(this).parent().find('.arrow').toggleClass('arrow-animate');
    $(this).parent().find('.content').slideToggle(280);
});

$(document).on("click", "a.showAnswer" , function() {
    $(this).parent().nextAll("div.customInfobox").first().slideToggle(280);
});
