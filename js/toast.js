'use strict';
window.BloomToast = (() => {
  let timer, clearTimer;
  function show(message) {
    const toast = document.getElementById('toast');
    clearTimeout(timer);
    clearTimeout(clearTimer);
    toast.textContent = message;
    toast.classList.add('visible');
    timer = setTimeout(() => {
      toast.classList.remove('visible');
      clearTimer = setTimeout(() => { toast.textContent = ''; }, 250);
    }, 3000);
  }
  return {show};
})();
