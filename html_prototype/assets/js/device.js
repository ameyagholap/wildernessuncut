/* device.js — loaded first in every page's <head>. Phones go to mobile.html; mobile.html on a desktop goes to sign-in.
   A phone is a touch-first device with a small screen. The window size is not used, so a narrow desktop window stays put. */
(function () {
  'use strict';
  const phone = window.matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
  const onNotice = /\/mobile(\.html)?$/.test(location.pathname);
  if (phone && !onNotice) location.replace('mobile.html');
  else if (!phone && onNotice) location.replace('index.html');
})();
