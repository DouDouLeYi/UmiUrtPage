import React, { useEffect, useRef, useState } from 'react';
// @ts-ignore
import { TRDate, TRCalendar } from '@/components';
import styles from './index.less';
import { queryMenuPhoto } from '@/pages/LoadSideEnergyCenter/service';
import { MENU_TYPE_CODE } from '@/pages/LoadSideEnergyCenter/helper';
import energy_center_title from '@/assets/img/energy_center_title.png';
import control_rectangle from '@/assets/img/control_rectangle.png';
import { useSize } from 'ahooks';

interface IProps {
  menuCode?: string;
}
const OuterTitle: React.FC<IProps> = (props) => {
  const { menuCode } = props;
  const imgRef = useRef<any>(null);
  const [menuPhoto, setMenuPhoto] = useState('');

  useEffect(() => {
    feachPhtot();
  }, []);
  const feachPhtot = async () => {
    const res: any = await queryMenuPhoto(menuCode);
    setMenuPhoto(res?.menuPhoto);
  };
  return (
    <div
      className={styles.outerTitle}
      style={{
        background: [MENU_TYPE_CODE.CLOUD_CONTROL, MENU_TYPE_CODE.STORAGE_MONITOR].includes(
          menuCode,
        )
          ? `url(${control_rectangle})`
          : `url(${energy_center_title})`,
        backgroundSize: '100% 100%',
      }}
    >
      <div className={styles.title_time}>
        <TRCalendar fontSize={18} formatStr="yyyy年MM月DD日" />
        {[MENU_TYPE_CODE.CLOUD_CONTROL, MENU_TYPE_CODE.STORAGE_MONITOR].includes(menuCode) ? (
          <img
            ref={imgRef}
            className={styles.title_img}
            style={{
              left: `calc(50% - ${(useSize(imgRef?.current)?.width ?? 0) / 2}px)`,
              position: 'absolute',
              height: '68px',
            }}
            src={`/annex/annex/downLoadFile/${menuPhoto}`}
          />
        ) : null}
        <TRDate fontSize={18} />
      </div>
    </div>
  );
};

export default OuterTitle;
