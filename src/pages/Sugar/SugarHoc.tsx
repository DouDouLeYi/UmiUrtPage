import React from 'react';

import { ConfigContext, config } from '@/pages/Sugar/helper';

const SugarHoc = function (WarpComComponent) {
  return function HOCComponent(props) {
    return (
      <div style={{ height: '100vh' }}>
        <ConfigContext.Provider value={config}>
          <WarpComComponent {...props} />
        </ConfigContext.Provider>
      </div>
    );
  };
};

export default SugarHoc;
