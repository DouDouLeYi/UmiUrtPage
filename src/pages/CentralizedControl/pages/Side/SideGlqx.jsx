import { forwardRef } from 'react';
import Echarts from '@/pages/CentralizedControl/components/Echarts';
import { TRContextBase } from '@/pages/CentralizedControl/base/TRContextBase';

const SideGlqx = forwardRef((props = {}, ref) => {
  return TRContextBase(Echarts, { ...props, ref });
});
export default SideGlqx;
