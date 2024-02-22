export const autoFit = (options) => {
  const { el, delay = 0, ignore = [], transition = 'none' } = options;
  let timer;
  const dom = el;
  const dw = dom.offsetWidth;
  const dh = dom.offsetHeight;
  const style = document.createElement('style');
  const ignoreStyle = document.createElement('style');
  style.lang = 'text/css';
  ignoreStyle.lang = 'text/css';
  style.id = 'autofit-style';
  ignoreStyle.id = 'ignoreStyle';
  style.innerHTML = `body {overflow: hidden;}`;
  const bodyEl = document.querySelector('body');
  bodyEl.appendChild(style);
  bodyEl.appendChild(ignoreStyle);
  dom.style.height = `${dh}px`;
  dom.style.width = `${dw}px`;
  dom.style.transformOrigin = `0 0`;
  dom.style.overflow = 'hidden';
  dom.style.transition = `${transition}s`;
  keepFit(dw, dh, dom, ignore);

  const resizeListener = function () {
    clearTimeout(timer);
    if (delay != 0)
      timer = setTimeout(() => {
        keepFit(dw, dh, dom, ignore);
      }, delay);
    else {
      keepFit(dw, dh, dom, ignore);
    }
  };

  window.addEventListener('resize', resizeListener);

  return function () {
    document.querySelector('#autofit-style').remove();
    const ignoreStyleDOM = document.querySelector('#ignoreStyle');
    ignoreStyleDOM && ignoreStyleDOM.remove();
    window.removeEventListener('resize', resizeListener);
  };
};

export function keepFit(dw, dh, dom, ignore) {
  let clientHeight = document.documentElement.clientHeight;
  let clientWidth = document.documentElement.clientWidth;
  let currScale = clientWidth / clientHeight < dw / dh ? clientWidth / dw : clientHeight / dh;
  dom.style.height = `${clientHeight / currScale}px`;
  dom.style.width = `${clientWidth / currScale}px`;
  dom.style.transform = `scale(${currScale})`;
  const ignoreStyleDOM = document.querySelector('#ignoreStyle');
  ignoreStyleDOM.innerHTML = '';
  for (let item of ignore) {
    let itemEl = item.el || item.dom;
    typeof item == 'string' && (itemEl = item);
    if (!itemEl) {
      // eslint-disable-next-line no-console
      console.error(`autofit: bad selector: ${itemEl}`);
      continue;
    }
    let realScale = item.scale ? item.scale : 1 / currScale;
    let realFontSize = realScale != currScale ? item.fontSize : 'autofit';
    let realWidth = realScale != currScale ? item.width : 'autofit';
    let realHeight = realScale != currScale ? item.height : 'autofit';
    let regex = new RegExp(`${itemEl}(\x20|{)`, 'gm');
    let isIgnored = regex.test(ignoreStyleDOM.innerHTML);
    if (isIgnored) {
      continue;
    }
    ignoreStyleDOM.innerHTML += `\n${itemEl} { 
            transform: scale(${realScale})!important;
            transform-origin: 0 0;
            width: ${realWidth}!important;
            height: ${realHeight}!important;
        }`;
    if (realFontSize) {
      ignoreStyleDOM.innerHTML += `\n${itemEl} div ,${itemEl} span,${itemEl} a,${itemEl} * {
                font-size: ${realFontSize}px;
            }`;
    }
  }
}
