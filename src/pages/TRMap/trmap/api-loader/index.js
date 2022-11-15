import React, { useEffect, useState } from 'react';
import { getAMap } from '../../utils';

export const APILoader = ({ loading, children, onComplete, ...rest }) => {
  const [success, setSuccess] = useState(false);
  const [loaded, setLoaded] = useState(true);

  useEffect(() => {
    const AMap = getAMap();
    onComplete?.(AMap);
    setSuccess(true);
    setLoaded(false);
  }, [JSON.stringify(rest)]);

  if (loaded && loading) {
    return <>{loading}</>;
  }

  return <>{success && children}</>;
};
