/* Tüelsan sitesi – küçük şablon motoru (Preact üzerinde) */
(function () {
  var P = window.preact, h = P.h, Fragment = P.Fragment;
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g, WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  function look(p, scope) {
    p = p.trim();
    if (p === 'true') return true; if (p === 'false') return false; if (p === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(p)) return +p;
    if (/^'.*'$|^".*"$/.test(p)) return p.slice(1, -1);
    var v = scope, ks = p.split('.');
    for (var i = 0; i < ks.length; i++) { if (v == null) return undefined; v = v[ks[i]]; }
    return v;
  }
  function txt(v) { return v == null || typeof v === 'boolean' ? '' : String(v); }
  function interp(s, scope) { return s.indexOf('{{') < 0 ? s : s.replace(HOLE, function (_, p) { return txt(look(p, scope)); }); }
  function attr(s, scope) { var m = s.match(WHOLE); return m ? look(m[1], scope) : interp(s, scope); }
  function kids(n, scope) {
    var out = [];
    for (var c = n.firstChild; c; c = c.nextSibling) { var v = conv(c, scope); if (v != null) out.push(v); }
    return out;
  }
  function conv(n, scope) {
    if (n.nodeType === 3) return interp(n.nodeValue, scope);
    if (n.nodeType !== 1) return null;
    var tag = n.localName;
    if (tag === 'sc-if') return look((n.getAttribute('value') || '').replace(/[{}]/g, ''), scope) ? h(Fragment, null, kids(n, scope)) : null;
    if (tag === 'sc-for') {
      var list = look((n.getAttribute('list') || '').replace(/[{}]/g, ''), scope) || [], as = n.getAttribute('as') || 'item';
      return h(Fragment, null, list.map(function (it, i) { var s = Object.create(scope); s[as] = it; s.$index = i; return h(Fragment, { key: i }, kids(n, s)); }));
    }
    var props = {};
    for (var i = 0; i < n.attributes.length; i++) {
      var a = n.attributes[i], name = a.name;
      if (name.indexOf('hint-') === 0) continue;
      var v = attr(a.value, scope);
      if (name.slice(0, 2) === 'on') {
        if (typeof v !== 'function') continue;
        name = name.toLowerCase();
        if (name === 'onchange' && (tag === 'input' || tag === 'textarea')) name = 'oninput';
        props[name] = v; continue;
      }
      if (name === 'classname') name = 'class';
      if (name === 'htmlfor') name = 'for';
      if (v === undefined) continue;
      props[name] = v;
    }
    return h(tag, props, kids(n, scope));
  }
  var tplEl = document.getElementById('dc-tpl'), TPL = tplEl.content;
  function DCLogic(props) { P.Component.call(this, props); if (!this.state) this.state = {}; }
  DCLogic.prototype = Object.create(P.Component.prototype);
  DCLogic.prototype.constructor = DCLogic;
  DCLogic.prototype.render = function () { var vals = this.renderVals ? this.renderVals() || {} : {}; return h(Fragment, null, kids(TPL, vals)); };
  // Adresle gelen #bölüm bağlantıları (Google'dan gelenler dahil)
  try { if (location.hash && !localStorage.getItem('tuelsan-jump')) localStorage.setItem('tuelsan-jump', decodeURIComponent(location.hash.slice(1))); } catch (e) {}
  var src = document.getElementById('dc-logic').textContent;
  var Comp = new Function('DCLogic', src + '\n;return Component;')(DCLogic);
  var root = document.getElementById('dc-root');
  root.innerHTML = '';
  P.render(h(Comp, {}), root);
})();
