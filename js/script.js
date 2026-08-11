/* =========================================================================
   Big Light Hero — minimal interactivity
   Vanilla JS. No frameworks/libraries.
   Handles the hero CTA click and shows inline feedback.
   ========================================================================= */
(function () {
  "use strict";

  var cta = document.getElementById("hero-cta");
  var feedback = document.getElementById("hero-feedback");

  if (cta && feedback) {
    cta.addEventListener("click", function () {
      feedback.textContent = "Thanks for your interest! This is a demo call-to-action.";
      // Briefly move focus to the status message for screen-reader users.
      feedback.focus({ preventScroll: true });
    });
  }
})();