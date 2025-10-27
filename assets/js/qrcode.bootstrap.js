/*! QRCode loader: tries reliable CDNs, falls back to local placeholder. */
(function(){
  const SOURCES = [
    'https://unpkg.com/qrcodejs@1.0.0/qrcode.min.js',
    'https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'
  ];

  function loadScript(src){
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve(src);
      s.onerror = () => reject(new Error('Failed '+src));
      document.head.appendChild(s);
    });
  }

  async function ensureQRCode(){
    if (window.QRCode) {
      window.__QRCODE_VENDOR__ = 'existing';
      return true;
    }
    for (const src of SOURCES){
      try {
        await loadScript(src);
        if (window.QRCode){
          window.__QRCODE_VENDOR__ = src;
          return true;
        }
      } catch(e){ /* try next */ }
    }
    // fallback to local placeholder
    await loadScript('/assets/js/qrcode.placeholder.js');
    window.__QRCODE_VENDOR__ = 'placeholder';
    return !!window.QRCode;
  }

  // Expose a ready promise
  window.qrcodeReady = ensureQRCode();
})();