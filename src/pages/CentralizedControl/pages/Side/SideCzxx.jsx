import React, { forwardRef } from 'react';
import List from '@/pages/CentralizedControl/components/List';

const SideCzxx = forwardRef((props = {}, ref) => {
  return <List flex="column-reverse" {...props} ref={ref} />;
});
export default SideCzxx;
