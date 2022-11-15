import React from 'react';

export const MapContext = React.createContext();

export const useMap = () => {
  return React.useContext(MapContext);
};
