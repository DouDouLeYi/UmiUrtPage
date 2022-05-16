import { forwardRef } from 'react';
import List from '@/pages/CentralizedControl/components/List';
import { TRContextBase } from '@/pages/CentralizedControl/base/TRContextBase';
import CenterSideYxzbTwo from '@/pages/CentralizedControl/pages/Side/CenterSideYxzbTwo';

const SideYxzb = forwardRef((props = {}, ref) => {
  if (
    props?.apiParams?.modularCode === 'secondPageOperationIndex' &&
    props?.menuCode === 'CenterMonitor'
  )
    return TRContextBase(CenterSideYxzbTwo, { ...props, ref });
  return TRContextBase(List, { ...props, ref });
});
export default SideYxzb;
