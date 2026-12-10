/* Blog ad slots: same units as home page, loaded only when scrolled near. */
(function () {
  var UNITS = {
    banner: { key: "5f67c3aa64213386f04a397f9f6a38aa", desktop: [468, 60], mobile: [320, 50] },
    box: { key: "1ea1f8e32afbf0f6efe296bcaaa0ca18", desktop: [300, 250], mobile: [250, 250] }
  };

  function load(el) {
    if (el.dataset.loaded) return;
    el.dataset.loaded = "1";
    var unit = UNITS[el.dataset.adSlot];
    if (!unit) return;
    var size = window.innerWidth >= 900 ? unit.desktop : unit.mobile;
    var w = size[0], h = size[1];
    var html =
      '<!DOCTYPE html><html><head><style>body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head><body>' +
      '<script>window.atOptions={"key":"' + unit.key + '","format":"iframe","height":' + h + ',"width":' + w + ',"params":{}};</scr' + 'ipt>' +
      '<script src="https://www.highrevenueformat.com/' + unit.key + '/invoke.js"></scr' + 'ipt>' +
      '</body></html>';
    var f = document.createElement("iframe");
    f.srcdoc = html;
    f.width = w;
    f.height = h;
    f.style.cssText = "width:" + w + "px;height:" + h + "px;border:none;max-width:100%;display:block;margin:0 auto;";
    f.setAttribute("scrolling", "no");
    f.setAttribute("frameborder", "0");
    f.loading = "lazy";
    f.title = "Advertisement";
    el.appendChild(f);
  }

  var slots = document.querySelectorAll("[data-ad-slot]");
  if (!slots.length) return;
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { load(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: "240px" });
    slots.forEach(function (el) { io.observe(el); });
  } else {
    slots.forEach(load);
  }
})();
