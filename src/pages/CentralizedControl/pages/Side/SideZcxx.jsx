import { forwardRef } from 'react';
import List from '@/pages/CentralizedControl/components/List';
import { TRContextBase } from '@/pages/CentralizedControl/base/TRContextBase';

const SideZcxx = forwardRef((props = {}, ref) => {
  return TRContextBase(List, { ...props, asset: true, flex: 'column-reverse', ref });
});
export default SideZcxx;
