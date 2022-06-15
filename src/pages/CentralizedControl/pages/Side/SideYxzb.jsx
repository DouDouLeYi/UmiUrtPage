import React, { forwardRef } from 'react';
import List from '@/pages/CentralizedControl/components/List';
import { TRContextBase } from '@/pages/CentralizedControl/base/TRContextBase';
import CenterSideYxzbTwo from '@/pages/CentralizedControl/pages/Side/CenterSideYxzbTwo';

const SideYxzb = forwardRef((props = {}, ref) => {
  if (props?.apiParams?.modularCode === 'secondPageOperationIndex') {
    if (
      Object.values(props?.selectDept || {})?.length === 1 &&
      Object.values(props?.selectDept || {})[0]?.projectType === '风电'
    )
      return TRContextBase(List, { ...props, ref });
    else return TRContextBase(CenterSideYxzbTwo, { ...props, ref });
  } else {
    return TRContextBase(List, { ...props, ref });
  }
});
export default React.memo(SideYxzb);
