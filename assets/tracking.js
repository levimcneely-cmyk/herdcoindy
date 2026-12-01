/* The Herd Co. — analytics, ad conversion tracking, and lead source capture.
   Paste IDs below once the accounts exist. While an ID is blank, nothing for it loads. */
window.HERD_TRACKING = {
  ga4: '',               // Google Analytics 4 measurement ID, e.g. 'G-XXXXXXXXXX'
  googleAds: '',         // Google Ads tag ID, e.g. 'AW-123456789'
  googleAdsLead: '',     // Google Ads conversion label for a form lead, e.g. 'AbCdEfGh123'
  googleAdsCall: '',     // optional: conversion label for a phone tap
  metaPixel: ''          // Meta (Facebook/Instagram) Pixel ID, e.g. '1234567890'
};

(function () {
  var T = window.HERD_TRACKING;

  // Remember where this visitor came from (ad click IDs, UTM tags, referrer) for the visit.
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  var src = {};
  try { src = JSON.parse(sessionStorage.getItem('herd_src') || '{}'); } catch (e) {}
  try {
    var q = new URLSearchParams(location.search), found = false;
    KEYS.forEach(function (k) { var v = q.get(k); if (v) { src[k] = v.slice(0, 200); found = true; } });
    if (!src.landing) { src.landing = location.pathname; src.referrer = (document.referrer || '').slice(0, 200); }
    if (found || !sessionStorage.getItem('herd_src')) sessionStorage.setItem('herd_src', JSON.stringify(src));
  } catch (e) {}
  window.herdSource = function () {
    var s = src.utm_source || (src.gclid || src.gbraid || src.wbraid ? 'google-ads' : src.fbclid ? 'meta-ads' : '') ||
            (src.referrer ? src.referrer.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : 'direct');
    return { source: s, medium: src.utm_medium || '', campaign: src.utm_campaign || '', term: src.utm_term || '', landing: src.landing || '' };
  };

  // Google tag (GA4 and/or Google Ads)
  var gId = T.ga4 || T.googleAds;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  if (gId) {
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + gId; document.head.appendChild(s);
    gtag('js', new Date());
    if (T.ga4) gtag('config', T.ga4);
    if (T.googleAds) gtag('config', T.googleAds);
  }

  // Meta Pixel
  if (T.metaPixel) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', T.metaPixel); fbq('track', 'PageView');
  }

  // Conversion events
  window.herdTrack = function (kind, extra) {
    try {
      if (kind === 'lead') {
        if (gId) gtag('event', 'generate_lead', extra || {});
        if (T.googleAds && T.googleAdsLead) gtag('event', 'conversion', { send_to: T.googleAds + '/' + T.googleAdsLead });
        if (T.metaPixel && window.fbq) fbq('track', 'Lead');
      } else if (kind === 'call') {
        if (gId) gtag('event', 'phone_click');
        if (T.googleAds && T.googleAdsCall) gtag('event', 'conversion', { send_to: T.googleAds + '/' + T.googleAdsCall });
        if (T.metaPixel && window.fbq) fbq('track', 'Contact');
      } else if (kind === 'email') {
        if (gId) gtag('event', 'email_click');
        if (T.metaPixel && window.fbq) fbq('track', 'Contact');
      }
    } catch (e) {}
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"],a[href^="mailto:"]');
    if (a) herdTrack(a.getAttribute('href').indexOf('tel:') === 0 ? 'call' : 'email');
  });
})();
