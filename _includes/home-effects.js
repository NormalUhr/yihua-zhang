(function () {
  var root = document.documentElement;
  var reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* A token is a Latin word, a single Chinese character or punctuation
     mark, or a run of ASCII whitespace. The no-break space in "Seed 2.0"
     is not whitespace here, so the name stays one token. */
  var TOKEN = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]|[^ \t\n\r\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]+|[ \t\n\r]+/g;
  var SPACE = /^[ \t\n\r]+$/;

  // However long the intro is, the time between its first and last token
  // is at most this many milliseconds, plus the pauses before emphasized
  // phrases.
  var STREAM_TIME = 1500;

  /* Wraps every token of the element's text in a span. An <em> is wrapped
     whole, so the emphasized phrase appears as one piece. */
  function wrapTokens(element, tokens) {
    Array.from(element.childNodes).forEach(function (node) {
      if (node.nodeType === Node.TEXT_NODE) {
        var fragment = document.createDocumentFragment();
        (node.data.match(TOKEN) || []).forEach(function (piece) {
          if (SPACE.test(piece)) {
            fragment.append(piece);
            return;
          }
          var token = document.createElement("span");
          token.className = "token";
          token.textContent = piece;
          fragment.append(token);
          tokens.push(token);
        });
        node.replaceWith(fragment);
      } else if (node.nodeName === "EM") {
        var token = document.createElement("span");
        token.className = "token token-phrase";
        node.replaceWith(token);
        token.append(node);
        tokens.push(token);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        wrapTokens(node, tokens);
      }
    });
  }

  /* The intro appears token by token, the way a language model streams its
     answer, with a short pause before an emphasized phrase. In a long
     intro the tokens come closer together, so that they fit in
     STREAM_TIME. */
  function streamIntro(paragraphs) {
    var tokens = [];
    paragraphs.forEach(function (paragraph) {
      wrapTokens(paragraph, tokens);
    });
    var step = Math.min(root.lang.indexOf("zh") === 0 ? 22 : 34, STREAM_TIME / tokens.length);
    var delay = 250;
    tokens.forEach(function (token) {
      if (token.classList.contains("token-phrase")) delay += 260;
      token.style.setProperty("--token-delay", Math.round(delay) + "ms");
      delay += step;
    });
    // The links and sections rise as the last token appears.
    root.style.setProperty("--entrance-rest-delay", Math.round(delay) + "ms");
    paragraphs.forEach(function (paragraph) {
      paragraph.classList.add("is-streaming");
    });
  }

  /* Each letter of the English name gets bolder as the pointer comes near
     it. Fraunces is a variable font, so every weight in between exists. */
  function weightFollowsPointer(name) {
    var text = name.textContent;
    var characters = Array.from(text);

    // Where each letter starts while the name is one run of text, which
    // the font kerns as a whole.
    var range = document.createRange();
    var offset = 0;
    var kerned = characters.map(function (character) {
      range.setStart(name.firstChild, offset);
      range.setEnd(name.firstChild, offset + character.length);
      offset += character.length;
      return range.getBoundingClientRect().left;
    });

    var label = document.createElement("span");
    label.className = "visually-hidden";
    label.textContent = text;
    var shown = document.createElement("span");
    shown.setAttribute("aria-hidden", "true");
    var letters = characters.map(function (character) {
      var letter = document.createElement("span");
      letter.className = "name-letter";
      letter.textContent = character;
      shown.append(letter);
      return letter;
    });
    name.replaceChildren(label, shown);

    // WebKit does not kern across the letter elements. A margin restores
    // the kerned distance between each pair of letters.
    var fontSize = parseFloat(getComputedStyle(name).fontSize);
    var split = letters.map(function (letter) {
      return letter.getBoundingClientRect().left;
    });
    letters.forEach(function (letter, index) {
      if (index === 0) return;
      var correction = (kerned[index] - kerned[index - 1]) - (split[index] - split[index - 1]);
      if (Math.abs(correction) > 0.05) letter.style.marginLeft = (correction / fontSize).toFixed(4) + "em";
    });

    var restWeight = parseFloat(getComputedStyle(name).fontWeight);
    var nearWeight = 680;
    var pointer = null;
    var resting = true;
    var frame = 0;

    function update() {
      frame = 0;
      var reach = parseFloat(getComputedStyle(name).fontSize) * 1.5;
      var area = name.getBoundingClientRect();
      var near = pointer !== null &&
        pointer.x > area.left - reach && pointer.x < area.right + reach &&
        pointer.y > area.top - reach && pointer.y < area.bottom + reach;
      if (!near && resting) return;
      // Read every position before changing any weight, so the browser
      // lays out the name once per frame.
      var centers = letters.map(function (letter) {
        var box = letter.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      });
      letters.forEach(function (letter, index) {
        var weight = restWeight;
        if (near) {
          var distance = Math.hypot(pointer.x - centers[index].x, pointer.y - centers[index].y);
          var nearness = Math.max(0, 1 - distance / reach);
          weight += (nearWeight - restWeight) * nearness * nearness * (3 - 2 * nearness);
        }
        letter.style.fontWeight = Math.round(weight);
      });
      resting = !near;
    }

    function requestUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    addEventListener("pointermove", function (event) {
      pointer = { x: event.clientX, y: event.clientY };
      requestUpdate();
    }, { passive: true });
    root.addEventListener("pointerleave", function () {
      pointer = null;
      requestUpdate();
    });
    addEventListener("scroll", requestUpdate, { passive: true });
  }

  var paragraphs = Array.from(document.querySelectorAll(".intro > p"));
  if (paragraphs.length && root.matches(".fx-stream.first-visit")) streamIntro(paragraphs);

  var name = document.querySelector(".name-text");
  if (name && root.classList.contains("fx-name-weight") && !reduceMotion &&
      name.matches(":lang(en)") && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    // The letter positions are measured, so they need the web font.
    document.fonts.ready.then(function () {
      weightFollowsPointer(name);
    });
  }
})();
