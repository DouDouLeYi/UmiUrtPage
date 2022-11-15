import React, { useState, useImperativeHandle } from 'react';
import { BaseMap } from './map';
import { MapContext } from './context';
import { APILoader } from '../api-loader';

export const TRMap = React.forwardRef(
  ({ mapKey, version, plugins, AMapUI, Loca, loading, onMapCreate, ...rest }, ref) => {
    const [aMap, setAMap] = useState();
    const [map, setMap] = useState();

    useImperativeHandle(ref, () => map, [map]);

    return (
      <MapContext.Provider
        value={{
          AMap: aMap,
          map,
        }}
      >
        <APILoader
          mapKey={mapKey}
          version={version}
          plugins={plugins}
          Loca={Loca}
          AMapUI={AMapUI}
          loading={loading}
          onComplete={(obj) => {
            setAMap(obj);
          }}
        >
          <BaseMap
            loading={loading}
            {...rest}
            map={map}
            onMapCreate={(obj) => {
              setMap(obj);
            }}
          />
        </APILoader>
      </MapContext.Provider>
    );
  },
);

export { useMap } from './context';
