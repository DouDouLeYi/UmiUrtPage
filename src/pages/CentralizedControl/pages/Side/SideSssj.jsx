import { forwardRef } from 'react';
import List from '@/pages/CentralizedControl/components/List';
import { TRContextBase } from '@/pages/CentralizedControl/base/TRContextBase';

const SideSssj = forwardRef((props = {}, ref) => {
  return TRContextBase(List, { ...props, asset: true, ref });
});
export default SideSssj;
