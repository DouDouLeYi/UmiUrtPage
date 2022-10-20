function isFullscreen() {
  return !!(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement
  );
}

function fullScreen() {
  const isTrue = document && document.documentElement;
  if (isTrue && document?.documentElement?.requestFullscreen) {
    document.documentElement.requestFullscreen();
  } else if (isTrue && document?.documentElement?.mozRequestFullScreen) {
    // 火狐
    document.documentElement.mozRequestFullScreen();
  } else if (isTrue && document?.documentElement?.webkitRequestFullScreen) {
    // 谷歌等
    document.documentElement.webkitRequestFullScreen();
  } else if (isTrue && document?.documentElement?.msRequestFullscreen) {
    // IE
    document.documentElement.msRequestFullscreen();
  } else {
    document.documentElement.requestFullscreen();
  }
}

function exitFullScreen() {
  let cfs =
      document.cancelFullScreen ||
      document.webkitCancelFullScreen ||
      document.mozCancelFullScreen ||
      document.exitFullScreen,
    wscript;

  if (typeof cfs != 'undefined' && cfs) {
    cfs.call(document);
    return;
  }
  if (typeof window.ActiveXObject != 'undefined') {
    wscript = new ActiveXObject('WScript.Shell');
    if (wscript != null) {
      wscript.SendKeys('{F11}');
    }
  }
}

function toggleFull() {
  const isFullsc = isFullscreen();
  isFullsc ? exitFullScreen() : fullScreen();
  return !isFullsc;
}

export { isFullscreen, fullScreen, exitFullScreen, toggleFull };
