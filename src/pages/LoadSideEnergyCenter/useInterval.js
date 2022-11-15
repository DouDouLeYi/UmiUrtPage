import React from 'react';

function useInterval(callback, delay) {
  const savedCallback = React.useRef();

  const timerRef = React.useRef();
  // Remember the latest callback.
  React.useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval.
  React.useEffect(() => {
    function tick() {
      savedCallback.current();
    }
    if (delay !== null) {
      timerRef.current = setInterval(tick, delay);
      return () => clearInterval(timerRef.current);
    }
  }, [delay]);

  const clear = React.useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  }, []);

  return clear;
}

export default useInterval;
