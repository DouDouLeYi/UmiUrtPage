import style from './index.less';
import { REVEAL_DATA } from '@/pages/CentralizedControl/helper';

export const _renderMarkerContent = (obj = {}) => {
  let domStr = `<div class="${style.marker}" style="background: ${
    REVEAL_DATA[obj?.manageStatus]?.color || REVEAL_DATA.run.color
  };"></div>`;
  return domStr;
};
