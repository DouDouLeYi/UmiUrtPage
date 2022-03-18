import React, { forwardRef } from 'react';
import List from '@/pages/CentralizedControl/components/List';

const SideZcxx = forwardRef((props = {}, ref) => {
  return <List flex="column-reverse" asset={true} {...props} ref={ref} />;
});
export default SideZcxx;
