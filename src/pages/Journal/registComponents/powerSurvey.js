import BlocksHOC from '@/pages/Journal/Panel/blocksHOC';
import React from 'react';
const PowerSurvey = function ({ data }) {
  return (
    <div key={data.id} style={{ width: '100%', height: '100%' }}>
      {data.name}
    </div>
  );
};
export default BlocksHOC(PowerSurvey);
