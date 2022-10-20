import React from 'react';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { useStaticState } from '#/utils/trHooks';

export default function WeatherIcon({ style = {}, id = 999 }) {
  const MyIcon = useStaticState(
    createFromIconfontCN({
      scriptUrl: 'https://static.gw-greenenergy.com/typeface/style/weather/iconfont.js',
    }),
  );
  return <MyIcon type={`icon-a-${id}`} style={{ fontSize: '12px', ...style }} />;
}
