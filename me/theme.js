/* Dahshan Apps - shared theme switcher, memory and video behaviour */
(function () {
  var root = document.documentElement;
  var cur = root.getAttribute('data-theme') || 'c';
  var base = root.getAttribute('data-root') || '';
  var MAP = { a: base + 'a/', b: base + 'b/', c: base };
  var LABEL = { a: 'حديث', b: 'هادئ', c: 'جسور' };
  var KEY = 'dahshan-theme';

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  /* remembered choice wins on load (one hop, no loop) */
  var stored = get();
  if (stored && MAP[stored] && stored !== cur) { location.replace(MAP[stored]); return; }

  function build() {
    if (document.querySelector('.theme-switch')) return;
    var box = document.createElement('div');
    box.className = 'theme-switch';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'الشكل');
    var tag = document.createElement('span');
    tag.className = 'ts-label';
    tag.textContent = 'الشكل';
    box.appendChild(tag);
    ['a', 'b', 'c'].forEach(function (id) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ts-btn' + (id === cur ? ' is-on' : '');
      b.setAttribute('data-theme-id', id);
      b.setAttribute('aria-label', 'الشكل ' + LABEL[id]);
      b.setAttribute('aria-pressed', id === cur ? 'true' : 'false');
      b.innerHTML = '<i class="ts-dot d-' + id + '"></i><span>' + LABEL[id] + '</span>';
      b.addEventListener('click', function () {
        set(id);
        if (id === cur) return;
        root.classList.add('switching');
        setTimeout(function () { location.href = MAP[id]; }, 170);
      });
      box.appendChild(b);
    });
    document.body.appendChild(box);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();

  /* promo video: autoplay when it is cheap, tap to play when it is not */
  function video() {
    var v = document.getElementById('promo');
    if (!v) return;
    var frame = v.parentNode, btn = document.getElementById('playbtn');
    var c = navigator.connection || {};
    var frugal = c.saveData === true || /(^|-)2g$/.test(c.effectiveType || '');
    function paused() { frame.classList.add('paused'); }
    function playing() { frame.classList.remove('paused'); }
    if (frugal) { paused(); }
    else {
      v.muted = true;
      var p = v.play();
      if (p && p.catch) p.catch(paused);
      v.addEventListener('playing', playing);
      v.addEventListener('pause', paused);
    }
    if (btn) btn.addEventListener('click', function () { playing(); v.play(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { try { v.pause(); } catch (e) {} }
      else if (!frugal) { try { v.play(); } catch (e) {} }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', video);
  else video();
})();
