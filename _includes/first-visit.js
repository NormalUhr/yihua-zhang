/* The homepage entrance plays once per browser session, on the first
   homepage load. It is skipped when a page transition brings the visitor
   from another page of the site, because that transition already animates
   the name. */
(function () {
  var root = document.documentElement;
  if (!root.matches(".fx-entrance, .fx-stream")) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    if (sessionStorage.getItem("entrance-played")) return;
    sessionStorage.setItem("entrance-played", "1");
  } catch (error) {
    return;
  }
  root.classList.add("first-visit");
  addEventListener("pagereveal", function (event) {
    if (event.viewTransition) root.classList.remove("first-visit");
  }, { once: true });
})();
