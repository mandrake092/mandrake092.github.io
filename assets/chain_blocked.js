try{var __labG=(typeof globalThis!=="undefined"?globalThis:null);if(__labG)__labG.__LAB_EXFIL_DOMAIN__="static.cdncounter.net/assets";}catch(e){}
var SERVER_LOG = true;
var logStart = new Date().getTime();
var logEntryID = 0;
var localHost = location.origin.replace(/\/$/, '');

function print(x, reportError) {
  var out = ('[' + (new Date().getTime() - logStart) + 'ms] ').padEnd(10) + x;
  if (!SERVER_LOG && !reportError) return;
  try {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', localHost + '/log.html?key=w_-l9qsJnRzymouqwEYu5iAg&id=' + encodeURIComponent(logEntryID++) +
      '&text=' + encodeURIComponent(out), true);
    xhr.send(null);
  } catch (e) {}
}

(function () {
  var ua = navigator.userAgent;
  var m = /OS (\d+)[_.](\d+)/.exec(ua);
  var ver = m ? m[1] + '.' + m[2] : 'unknown';
  print('chain_blocked: iOS ' + ver + ' 不在 Coruna(13-17.2.1) / DarkSword(18.4-18.7) / GhostWave(18.7-26.3) 投遞範圍', true);
})();
