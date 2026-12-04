// Evolving Play edition of Adventures With Anxiety (Nicky Case and Monplaisir, public domain, CC0).
// What this file changes, and why (Jamie, 4 Dec: partner games should be phone-ready and feel like EP games):
//  1. Fits any screen: the game is drawn at 360x600, so it is scaled to fill the phone, tablet or iframe, upright or
//     sideways. Before, a sideways phone cut the top off.
//  2. No pop-ups or outside links (the Playground runs games in an iframe; EP rule: no pop-ups). The page below the
//     game (share buttons, credits links) is hidden; links inside the game become plain text.
//  3. Swearing off by default (school audiences); ?cuss=1 turns the original words back on. Set in Game.js.
//  4. Playground connection: game_ready, session_started, and round_completed at the end of each act, with the
//     fears the player chose (harm / alone / bad person), so the Playground can show what happened.
//  5. "tap anywhere" on touch screens instead of "click or spacebar".
// Nothing about the player leaves the device except these counts, sent only to an allow-listed Playground page.
(function () {
  'use strict';

  // ---- 1. Fit the 360x600 game to the screen.
  var W = 360, H = 600;
  function fit() {
    var gc = document.getElementById('game_container');
    if (!gc) return;
    // Scale up to fill, but never beyond what keeps the whole stage visible.
    var s = Math.min(window.innerWidth / W, window.innerHeight / H);
    gc.style.transform = 'scale(' + s + ')';
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  // ---- 2. Plain text in place of outside links, inside the game.
  function unlink() {
    var links = document.querySelectorAll('#game_container a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i], span = document.createElement('span');
      span.innerHTML = a.innerHTML;
      span.className = 'ep-was-link';
      a.parentNode.replaceChild(span, a);
    }
  }

  // ---- 4. Playground bridge (contract v0.1, as in the other EP games). Active only with ?embed=1 inside an
  // allow-listed parent page; standalone play sends nothing.
  var ALLOWED = ['https://evolvingplay.org', 'https://www.evolvingplay.org'];
  var params = new URLSearchParams(location.search);
  var embedded = params.get('embed') === '1' && window.parent !== window;
  var origin = null, sessionId = null;
  if (embedded) {
    try { var o = new URL(document.referrer).origin; if (ALLOWED.indexOf(o) >= 0) origin = o; } catch (e) { /* no referrer */ }
  }
  function send(type, payload) {
    if (!origin) return;
    window.parent.postMessage({ source: 'ep-adventures-with-anxiety', schema_version: '0.1', type: type,
      session_id: sessionId, payload: payload || {} }, origin);
  }
  window.addEventListener('message', function (e) {
    if (!origin || e.source !== window.parent || e.origin !== origin) return;
    var d = e.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'init' && typeof d.session_id === 'string' && d.session_id.length <= 128) {
      sessionId = d.session_id;
      if (d.muted === true && window.Howler) window.Howler.mute(true);
    } else if (d.type === 'set_muted' && window.Howler) window.Howler.mute(d.muted === true);
  });

  var started = 0;
  function actSummary(act) {
    var g = window._ || {};
    var n = function (k) { return +g[k] || 0; };
    var ch = act;
    return {
      act: act,
      // How often the player (as the anxiety) attacked with each fear in this act: the game's own record.
      fear_harm: n('attack_harm_ch' + ch), fear_alone: n('attack_alone_ch' + ch), fear_bad: n('attack_bad_ch' + ch),
      ending: g['act' + ch + '_ending'] || g['a' + ch + '_ending'] || '',
      minutes: started ? Math.round((Date.now() - started) / 6000) / 10 : 0
    };
  }

  function hook() {
    if (typeof window.subscribe !== 'function') return;
    window.subscribe('START_GAME', function () { started = Date.now(); send('session_started', {}); });
    // The game saves at the start of each intermission: "act2" means act 1 has just finished, and so on.
    window.subscribe('SAVE_GAME', function (next) {
      var act = parseInt(String(next).replace('act', ''), 10) - 1;
      if (act >= 1) send('round_completed', actSummary(act));
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    // ---- 5. Touch wording.
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) document.body.classList.add('ep-touch');
    unlink();
    fit();
    hook();
    send('game_ready', {});
  });
  // Credits (end of act 4) count as the last round.
  window.EP_actFinished = function (act) { send('round_completed', actSummary(act)); };
})();
