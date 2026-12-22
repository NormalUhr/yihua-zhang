(function () {
  /* A link with data-qr opens the dialog that shows its QR code. Without
     JavaScript, or when the visitor opens the link in a new tab, the link
     shows the image itself. */
  Array.from(document.querySelectorAll("a[data-qr]")).forEach(function (link) {
    var dialog = document.getElementById(link.dataset.qr);
    if (!dialog || typeof dialog.showModal !== "function") return;

    link.addEventListener("click", function (event) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.showModal();
    });

    // The dialog has no padding, so a click whose target is the dialog
    // itself landed on the backdrop or between the image and the button.
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
  });
})();
