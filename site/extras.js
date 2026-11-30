/*
 * 이 발표에서 더한 동작
 * - 워드 클라우드: words.js 의 낱말을 [data-wordcloud="개수"] 상자 안의 타원(둥근 접시)에 촘촘히 배치한다
 *   많이 나온 낱말일수록 크게, 가운데부터. 외부 라이브러리 없이 직접 그린다
 * - 많이 나온 말 막대: [data-word-rank="개수"] 에 횟수 막대를 그린다
 */
(function () {
  "use strict";

  var ALL = Array.isArray(window.WORD_CLOUD) ? window.WORD_CLOUD.slice() : [];
  if (!ALL.length) return;
  ALL.sort(function (a, b) { return b.count - a.count; });
  var isPresent = document.documentElement.classList.contains("present");

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ---------- 많이 나온 말 막대 ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-word-rank]"), function (el) {
    var n = parseInt(el.getAttribute("data-word-rank"), 10) || 5;
    var top = ALL.slice(0, n);
    var max = top[0].count;
    el.innerHTML = top.map(function (w) {
      return '<li data-cat="' + esc(w.category) + '"><span class="rank-word">' + esc(w.word) + "</span>" +
        '<span class="rank-bar"><i style="width:' + Math.round(w.count / max * 100) + '%"></i></span>' +
        '<span class="rank-n">' + w.count + "<small>회</small></span></li>";
    }).join("");
  });

  /* ---------- 고민의 말, 답의 말: [data-word-compare="낱말,낱말"] 에 양쪽 막대 ---------- */
  // 같은 장면 안의 목록끼리는 같은 눈금(가장 큰 값)을 쓴다
  function findWord(name) {
    for (var i = 0; i < ALL.length; i++) if (ALL[i].word === name) return ALL[i];
    return null;
  }
  Array.prototype.forEach.call(document.querySelectorAll(".scene"), function (scene) {
    var lists = Array.prototype.slice.call(scene.querySelectorAll("[data-word-compare]"));
    if (!lists.length) return;
    var rows = lists.map(function (el) {
      return el.getAttribute("data-word-compare").split(",").map(function (s) { return findWord(s.trim()); }).filter(Boolean);
    });
    var max = 1;
    rows.forEach(function (ws) { ws.forEach(function (w) { max = Math.max(max, w["case"], w.feedback); }); });
    function side(cls, n) {
      // 막대 너비는 칸의 80%까지. 0이면 막대 없이 숫자만
      var pct = n === 0 ? 0 : Math.max(2, Math.round(n / max * 80));
      return '<span class="cmp-side ' + cls + '"><span class="cmp-bar" style="width:' + pct + '%"></span><span class="cmp-n">' + n + "</span></span>";
    }
    lists.forEach(function (el, k) {
      el.innerHTML = rows[k].map(function (w) {
        return "<li>" + side("is-case", w["case"]) + '<span class="cmp-word">' + esc(w.word) + "</span>" + side("is-fb", w.feedback) + "</li>";
      }).join("");
    });
  });

  /* ---------- 워드 클라우드 ---------- */
  var boxes = Array.prototype.slice.call(document.querySelectorAll("[data-wordcloud]"));
  if (!boxes.length) return;

  // 낱말 크기: 횟수의 제곱근에 비례 (큰 낱말이 지나치게 커지지 않게)
  function sizeOf(count, minC, maxC, minSize, maxSize) {
    var t = maxC === minC ? 1 : (count - minC) / (maxC - minC);
    return Math.round(minSize + (maxSize - minSize) * Math.sqrt(t));
  }
  function overlaps(r, placed, gap) {
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i];
      if (r.x < p.x + p.w + gap && r.x + r.w + gap > p.x && r.y < p.y + p.h + gap && r.y + r.h + gap > p.y) return true;
    }
    return false;
  }
  // 네모의 네 귀퉁이가 모두 타원 안에 있는지
  function inEllipse(r, cx, cy, a, b) {
    var xs = [r.x, r.x + r.w], ys = [r.y, r.y + r.h];
    for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) {
      var dx = (xs[i] - cx) / a, dy = (ys[j] - cy) / b;
      if (dx * dx + dy * dy > 1) return false;
    }
    return true;
  }

  // 한 번 배치해 본다. 다 들어가지 않으면 false
  function layout(box, words, W, H, minSize, maxSize, gap, pad) {
    box.querySelectorAll(".cloud-word").forEach(function (el) { el.remove(); });
    var placed = [];
    var cx = W / 2, cy = H / 2;
    var a = W / 2 - pad, b = H / 2 - pad;
    var minC = words[words.length - 1].count, maxC = words[0].count;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var el = document.createElement("span");
      el.className = "cloud-word";
      el.setAttribute("data-cat", w.category);
      var fs = sizeOf(w.count, minC, maxC, minSize, maxSize);
      if (fs < minSize + (maxSize - minSize) * 0.25) el.setAttribute("data-size", "s");
      el.style.fontSize = fs + "px";
      el.textContent = w.word;
      el.title = w.word + " " + w.count + "회 (사례 " + w["case"] + ", 피드백 " + w.feedback + ")";
      box.appendChild(el);
      var ew = el.offsetWidth, eh = el.offsetHeight;
      var done = false;
      // 가운데에서 바깥으로 촘촘한 나선을 따라 빈자리를 찾는다 (타원 비율에 맞춘 나선)
      var step = isPresent ? 1.6 : 0.6;
      for (var t = 0; t < 2000; t += 0.03) {
        var rr = step * t;
        if (rr > Math.max(a, b) * 1.05) break;
        var x = cx + rr * Math.cos(t) * (a / b) - ew / 2;
        var y = cy + rr * Math.sin(t) - eh / 2;
        var r = { x: x, y: y, w: ew, h: eh };
        if (inEllipse(r, cx, cy, a, b) && !overlaps(r, placed, gap)) {
          placed.push(r);
          el.style.left = Math.round(x) + "px";
          el.style.top = Math.round(y) + "px";
          done = true;
          break;
        }
      }
      if (!done) return false;
    }
    return true;
  }

  function draw(box) {
    var n = parseInt(box.getAttribute("data-wordcloud"), 10) || 20;
    var words = ALL.slice(0, n);
    var W = box.clientWidth;
    if (!W) return;
    if (isPresent) {
      var H = box.clientHeight;
      // 둥글게 보이도록 너비를 높이의 1.45배 안으로
      if (W > H * 1.45) { W = Math.round(H * 1.45); box.style.width = W + "px"; }
      var max = 220, min = 48;
      while (max > 70 && !layout(box, words, W, H, min, max, 8, 26)) { max -= 6; min = Math.max(28, min - 1); }
    } else {
      // 복습 모드: 폭에 맞춘 타원. 들어가지 않으면 글자를 줄이고, 그래도 안 되면 높이를 늘린다
      var h = Math.round(W * 0.8);
      box.style.height = h + "px";
      var maxR = Math.min(48, Math.max(30, W * 0.12)), minR = 13;
      var tries = 0;
      while (!layout(box, words, W, h, minR, maxR, 4, 10) && tries < 20) {
        if (maxR > 26) maxR -= 2; else { h += 30; box.style.height = h + "px"; }
        tries++;
      }
    }
  }

  function drawAll() { boxes.forEach(draw); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawAll);
  else drawAll();

  if (!isPresent) {
    var lastW = window.innerWidth, timer = null;
    window.addEventListener("resize", function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(timer);
      timer = setTimeout(drawAll, 150);
    });
  }
})();
