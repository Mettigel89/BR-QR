/*! Simple offline PDF text export (string or element.textContent) */
window.brPDFfromText = async function(title, text){
  const blob = new Blob([text], {type: 'text/plain'});
  const url = URL.createObjectURL(blob);
  try {
    if (navigator.share && /iPad|iPhone|Mac/i.test(navigator.userAgent)) {
      await navigator.share({title: title || 'Export', url});
      return;
    }
  } catch(e){}
  const a = document.createElement('a');
  a.href = url;
  a.download = (title || 'export') + '.txt'; // using .txt for broad iOS offline support in this stub
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

window.brPDF = window.brPDFfromText;
window.brPDFfromElement = function(title, element){
  const el = (typeof element === 'string') ? document.querySelector(element) : element;
  const text = el ? (el.innerText || el.textContent || '') : '';
  return window.brPDFfromText(title, text);
};