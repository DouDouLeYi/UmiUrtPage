export const isDark = () => {
  return document.body.parentElement.getAttribute('data-type-color') === 'dark';
};

export const isTRSingle = () => {
  return true;
  if (TERMINAL_ENV === 'SUB' && process.env.NODE_ENV === 'development') return true;
  return false;
};

export const isMain = () => {
  return window.__POWERED_BY_QIANKUN__ !== undefined;
};

//防抖
export const Debounce = (func, wait) => {
  let timeout;
  return function () {
    /* eslint-disable */
    let context = this;
    /* eslint-enable */
    let args = arguments;

    if (timeout) clearTimeout(timeout);

    let callNow = !timeout;
    timeout = setTimeout(() => {
      timeout = null;
    }, wait);

    if (callNow) func.apply(context, args);
  };
};

export const downloadHandle = (blob, fileName = 'abcdefg.zip') => {
  if (window.navigator.msSaveOrOpenBlob) {
    navigator.msSaveBlob(blob, fileName);
  } else {
    var link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = fileName;
    //此写法兼容可火狐浏览器
    document.body.appendChild(link);
    var evt = document.createEvent('MouseEvents');
    evt.initEvent('click', false, false);
    link.dispatchEvent(evt);
    document.body.removeChild(link);
  }
};

export function replaceGetParam(url = '', params = {}) {
  let keys = Object.keys(params);
  let values = Object.values(params);
  let resultUrl = url;
  keys.forEach((item, index) => {
    resultUrl = resultUrl.replace(
      '{' + item + '}',
      Array.isArray(values[index]) ? values[index].join('') : values[index],
    );
  });
  return resultUrl;
}
