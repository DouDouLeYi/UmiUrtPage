import React, { forwardRef } from 'react';
import Echarts from '@/pages/CentralizedControl/components/Echarts';

const SideGlqx = forwardRef((props = {}, ref) => {
  return <Echarts {...props} ref={ref} />;
});
export default SideGlqx;
