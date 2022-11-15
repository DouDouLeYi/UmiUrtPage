import React, { useRef, useEffect, useImperativeHandle } from 'react';
import { render } from 'react-dom';
import { useMap } from '../../trmap/map';
import { buildCreateOptions } from '../../utils';
import { renderMarkerComponent } from './utils';
import { allProps, setterMap, converterMap } from './config';
import { usePropsReactive } from '../../hooks';

export const Marker = React.forwardRef((props = {}, ref) => {
  const { map, AMap } = useMap();
  const contentWrapper = useRef();
  const instanceObj = useRef(null);

  const { onInstanceCreated } = usePropsReactive(props, instanceObj, {
    setterMap,
    converterMap,
  });

  useEffect(() => {
    if (map) {
      createInstance().then(() => {
        onInstanceCreated?.(instanceObj.current);
      });
    }
  }, [map]);

  useEffect(() => {
    if (map) {
      refreshMarkerLayout(props);
    }
  }, [props.className, props.render, props.children]);

  useImperativeHandle(ref, () => instanceObj.current, [instanceObj.current]);

  const createInstance = () => {
    const options = buildCreateOptions(props, allProps, converterMap);
    options.map = map;
    const marker = new AMap.Marker(options);

    instanceObj.current = marker;

    marker.render = (function (marker) {
      return function (component) {
        renderMarkerComponent(component, marker);
      };
    })(instanceObj.current);

    setMarkerLayout(props);
    setChildComponent(props);

    return Promise.resolve();
  };

  const setMarkerLayout = (props) => {
    if ('render' in props || ('children' in props && props.children)) {
      createContentWrapper();
      if ('className' in props && props.className) {
        contentWrapper.current.className = props.className;
      }
    }
  };

  const createContentWrapper = () => {
    contentWrapper.current = document.createElement('div');
    instanceObj.current.setContent(contentWrapper.current);
  };

  const setChildComponent = (props) => {
    if (contentWrapper.current) {
      if ('className' in props && props.className) {
        contentWrapper.current.className = props.className;
      }
      if ('render' in props) {
        renderMarkerComponent(props.render, instanceObj.current);
      } else if ('children' in props) {
        const child = props.children;
        const childType = typeof child;
        if (childType !== 'undefined' && contentWrapper.current) {
          render(<div>{child}</div>, contentWrapper.current);
        }
      }
    }
  };

  const refreshMarkerLayout = (nextProps) => {
    setChildComponent(nextProps);
  };

  return null;
});
