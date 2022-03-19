import { forwardRef } from 'react';
import List from '@/pages/CentralizedControl/components/List';
import { TRContextBase } from '@/pages/CentralizedControl/base/TRContextBase';

const SideCzxx = forwardRef((props = {}, ref) => {
  return TRContextBase(List, { ...props, flex: 'column-reverse', ref });
});
export default SideCzxx;
