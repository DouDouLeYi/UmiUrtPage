import { forwardRef } from 'react';
import List from '@/pages/CentralizedControl/components/List';
import { TRContextBase } from '@/pages/CentralizedControl/base/TRContextBase';

const SideYxzb = forwardRef((props = {}, ref) => {
  return TRContextBase(List, { ...props, ref });
});
export default SideYxzb;
