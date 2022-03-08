import React, { createContext } from 'react';
import type { IRouteComponentProps } from 'umi';

import UserConfig from '@/pages/Sugar/config';

export const config = new UserConfig();
export const ConfigContext = createContext<UserConfig>(config);

export default function Layouts({ children }: IRouteComponentProps) {
  return (
    <div style={{ height: '100vh' }}>
      <ConfigContext.Provider value={config}>{children}</ConfigContext.Provider>
    </div>
  );
}
