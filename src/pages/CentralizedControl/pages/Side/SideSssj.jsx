import React, { forwardRef } from 'react';
import List from '@/pages/CentralizedControl/components/List';

const SideSssj = forwardRef((props = {}, ref) => {
  return <List asset={true} {...props} ref={ref} />;
});
export default SideSssj;
