import { useState, useEffect } from 'react';

let timer = null;

function useRem(uiSize) {
  const [remSize, setRemSize] = useState((window.innerWidth * 100) / uiSize);
  useEffect(() => {
    setFontSize();
    window.addEventListener('resize', setFontSize);
    return () => {
      window.removeEventListener('resize', setFontSize);
      window.document.querySelector('html').removeAttribute('style');
      timer && clearTimeout(timer);
    };
  }, []);

  function setFontSize() {
    // timer && clearTimeout(timer)
    timer = setTimeout(function () {
      const remSize1 = (window.innerWidth * 100) / uiSize;
      setRemSize(remSize1);
      window.document.querySelector('html').setAttribute('style', `font-size: ${remSize1}px;`);
    }, 200);
  }

  return remSize;
}

export default useRem;
