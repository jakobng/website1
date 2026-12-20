(function () {
  // Reveal animations
  var cards = document.querySelectorAll(".film-card");
  var observerOptions = { threshold: 0.1 };

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  }, observerOptions);

  cards.forEach(function (card) {
    observer.observe(card);
  });
})();