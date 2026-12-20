"use client";

import { useEffect, useRef } from "react";

const isBrowser = () => typeof window !== "undefined";

const initFacebookPixel = (pixelId: string): void => {
  if (!isBrowser()) return;
  if (!(document.getElementById("facebook-pixel-script") || "fbq" in window)) {
    const pixelScript = document.createElement("script");
    pixelScript.id = "facebook-pixel-script";
    pixelScript.innerHTML = `
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${pixelId}');
      fbq('track', 'PageView');
    `;
    document.head.appendChild(pixelScript);

    const noscript = document.createElement("noscript");
    noscript.innerHTML = `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1"/>`;
    document.body.appendChild(noscript);
  }
};

const initGoogleAnalytics = (gaId: string): void => {
  if (!isBrowser()) return;
  if (!document.getElementById("google-analytics-script")) {
    const gaScript = document.createElement("script");
    gaScript.id = "google-analytics-script";
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
    document.head.appendChild(gaScript);

    const gaInitScript = document.createElement("script");
    gaInitScript.id = "google-analytics-init";
    gaInitScript.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${gaId}');
    `;
    document.head.appendChild(gaInitScript);
  }
};

const initGTMScript = (gtmId = "GTM-PKPWF2BF"): void => {
  if (!isBrowser()) return;
  if (!(document.getElementById("gtm-script") || "gtag" in window)) {
    const dataLayerScript = document.createElement("script");
    dataLayerScript.id = "gtm-datalayer";
    dataLayerScript.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${gtmId}', {
        send_page_view: false
      });
    `;
    document.head.appendChild(dataLayerScript);

    const gtmScript = document.createElement("script");
    gtmScript.id = "gtm-script";
    gtmScript.async = true;
    gtmScript.defer = true;
    gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
    document.head.appendChild(gtmScript);

    const noscript = document.createElement("noscript");
    noscript.innerHTML = `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`;
    document.body.insertBefore(noscript, document.body.firstChild);
  }
};

const initTikTokPixel = (pixelId: string): void => {
  if (!isBrowser()) return;
  if (!document.getElementById("tiktok-pixel-script")) {
    const pixelScript = document.createElement("script");
    pixelScript.id = "tiktok-pixel-script";
    pixelScript.innerHTML = `
      !function (w, d, t) {
        w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
        ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];
        ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
        for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
        ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};
        ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";
        ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};
        var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;
        var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
        ttq.load('${pixelId}');
        ttq.page();
      }(window, document, 'ttq');
    `;
    document.head.appendChild(pixelScript);
  }
};

const initSnapchatPixel = (pixelId: string): void => {
  if (!isBrowser()) return;
  if (!document.getElementById("snapchat-pixel-script")) {
    const pixelScript = document.createElement("script");
    pixelScript.id = "snapchat-pixel-script";
    pixelScript.innerHTML = `
      (function(e,t,n){
        if(e.snaptr)return;
        var a=e.snaptr=function(){
          a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)
        };
        a.queue=[];
        var s='script';
        var r=t.createElement(s);
        r.async=true;
        r.src=n;
        var u=t.getElementsByTagName(s)[0];
        u.parentNode.insertBefore(r,u);
      })(window,document,'https://sc-static.net/scevent.min.js');

      snaptr('init', '${pixelId}');
      snaptr('track', 'PAGE_VIEW');
    `;
    document.head.appendChild(pixelScript);
  }
};

const initHotjar = (siteId: string): void => {
  if (!isBrowser()) return;
  if (!document.getElementById("hotjar-script")) {
    const script = document.createElement("script");
    script.id = "hotjar-script";
    script.innerHTML = `
      (function(h,o,t,j,a,r){
        h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
        h._hjSettings={hjid:${siteId},hjsv:6};
        a=o.getElementsByTagName('head')[0];
        r=o.createElement('script');r.async=1;
        r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
        a.appendChild(r);
      })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
    `;
    document.head.appendChild(script);
  }
};

const initXPixel = (pixelId: string): void => {
  if (!isBrowser()) return;
  if (!document.getElementById("x-pixel-script")) {
    const script = document.createElement("script");
    script.id = "x-pixel-script";
    script.innerHTML = `
      !function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);
      },s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',
      a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');
      twq('config','${pixelId}');
    `;
    document.head.appendChild(script);
  }
};

const initGoogleAds = (conversionId: string): void => {
  if (!isBrowser()) return;
  if (!document.getElementById("google-ads-script")) {
    const gtagScript = document.createElement("script");
    gtagScript.id = "google-ads-script";
    gtagScript.async = true;
    gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${conversionId}`;
    document.head.appendChild(gtagScript);

    const gtagInitScript = document.createElement("script");
    gtagInitScript.id = "google-ads-init";
    gtagInitScript.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${conversionId}');
    `;
    document.head.appendChild(gtagInitScript);
  }
};

const INIT_DELAY = 2000;

interface LoadScriptsProps {
  gtmId?: string;
  facebookPixelId?: string;
  gtagId?: string;
  tiktokPixelId?: string;
  snapchatPixelId?: string;
  hotjarId?: string;
  xTwitterId?: string;
  googleAdsId?: string;
}

export default function LoadScripts({
  gtmId,
  facebookPixelId,
  gtagId,
  tiktokPixelId,
  snapchatPixelId,
  hotjarId,
  xTwitterId,
  googleAdsId,
}: LoadScriptsProps) {
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const hasInteracted = useRef(false);

  useEffect(() => {
    const runAll = (): void => {
      initGTMScript(gtmId || "GTM-PKPWF2BF");
      if (facebookPixelId) initFacebookPixel(facebookPixelId);
      if (gtagId) initGoogleAnalytics(gtagId);
      if (tiktokPixelId) initTikTokPixel(tiktokPixelId);
      if (snapchatPixelId) initSnapchatPixel(snapchatPixelId);
      if (hotjarId) initHotjar(hotjarId);
      if (xTwitterId) initXPixel(xTwitterId);
      if (googleAdsId) initGoogleAds(googleAdsId);
    };

    const loadScriptsOnEvent = (): void => {
      if (hasInteracted.current) return;
      hasInteracted.current = true;
      runAll();
      removeEventListeners();
    };

    const loadScriptsWithDelay = (): void => {
      timeoutIdRef.current = setTimeout(() => {
        if (!hasInteracted.current) {
          runAll();
          removeEventListeners();
        }
      }, INIT_DELAY);
    };

    const removeEventListeners = (): void => {
      document.removeEventListener("scroll", loadScriptsOnEvent);
      document.removeEventListener("mousemove", loadScriptsOnEvent);
      document.removeEventListener("touchstart", loadScriptsOnEvent);
      document.removeEventListener("click", loadScriptsOnEvent);
    };

    document.addEventListener("scroll", loadScriptsOnEvent, { passive: true });
    document.addEventListener("mousemove", loadScriptsOnEvent, {
      passive: true,
    });
    document.addEventListener("touchstart", loadScriptsOnEvent, {
      passive: true,
    });
    document.addEventListener("click", loadScriptsOnEvent, { passive: true });

    loadScriptsWithDelay();

    return () => {
      if (timeoutIdRef.current) clearTimeout(timeoutIdRef.current);
      removeEventListeners();
    };
  }, []);

  return null;
}
