/*! Placeholder QRCode (non-scannable). Replace by CDN loader when online. */
(function(){
  function drawPlaceholder(el, opts){
    const size = (opts && (opts.width || opts.height)) || 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = (opts && opts.colorLight) || '#fff';
    ctx.fillRect(0,0,size,size);
    ctx.fillStyle = (opts && opts.colorDark) || '#000';
    // draw a generic pattern + "QR"
    for (let i=0;i<size;i+=8){
      for (let j=0;j<size;j+=8){
        if ((i/8 + j/8) % 2 === 0) ctx.fillRect(i, j, 4, 4);
      }
    }
    ctx.fillRect(0,0,28,28);
    ctx.fillRect(size-28,0,28,28);
    ctx.fillRect(0,size-28,28,28);
    ctx.font = Math.floor(size*0.22) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('QR', size/2, size/2);
    el.innerHTML = '';
    el.appendChild(canvas);
  }

  function QRCode(el, optsOrText){
    const elTarget = (typeof el === 'string') ? document.querySelector(el) : el;
    if (!elTarget) throw new Error('Element not found for QRCode');
    if (typeof optsOrText === 'string'){
      drawPlaceholder(elTarget, {text: optsOrText});
    } else {
      drawPlaceholder(elTarget, optsOrText || {});
      this.clear = () => { elTarget.innerHTML = ''; };
      this.makeCode = (t) => { drawPlaceholder(elTarget, optsOrText || {}); };
    }
  }

  QRCode.CorrectLevel = { L:1, M:0, Q:3, H:2 };

  window.QRCode = QRCode;
})();