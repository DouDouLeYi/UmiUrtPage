import type { PropsWithChildren } from 'react';
import React, { useState, useEffect } from 'react';
import styles from './index.less';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel/index';
import DataTab from '@/pages/Sugar/candy/components/filePanel/components/dataTab';
import EventTab from '@/pages/Sugar/candy/components/filePanel/components/eventTab';
import StyleTab from '@/pages/Sugar/candy/components/filePanel/components/styleTab';
import StructTab from '@/pages/Sugar/candy/components/filePanel/components/structTab';
import AnimateTab from '@/pages/Sugar/candy/components/filePanel/components/AnimateTab';
import { CANDY_TYPE } from '@/pages/Sugar/helper';

const TAB_TYPE = {
  STYLE: 'style',
  DATA: 'data',
  EVENT: 'event',
  STRUCT: 'struct',
  ANIMATE: 'animate',
};

export default function PenPanel(props: PropsWithChildren<PanelProps>) {
  const [active, setActive] = useState(TAB_TYPE.STYLE);
  const [isCandy, setIsCandy] = useState(false);
  useEffect(() => {
    if (props?.candyType || '' in CANDY_TYPE) {
      setActive(TAB_TYPE.DATA);
      setIsCandy(true);
    }
  }, []);

  const tabData = () => {
    if (isCandy) return [{ title: '数据', type: TAB_TYPE.DATA }];
    return [
      { title: '外观', type: TAB_TYPE.STYLE },
      { title: '属性', type: TAB_TYPE.DATA },
      { title: '事件', type: TAB_TYPE.EVENT },
      { title: '动效', type: TAB_TYPE.ANIMATE },
      { title: '结构', type: TAB_TYPE.STRUCT },
    ];
  };
  return (
    <div className={styles.container}>
      <TabPan tabData={tabData()} active={active} setActive={setActive} />
      {active === TAB_TYPE.STYLE && !isCandy ? <StyleTab {...props} /> : null}
      {active === TAB_TYPE.DATA ? <DataTab {...props} state={props.state} /> : null}
      {active === TAB_TYPE.EVENT && !isCandy ? <EventTab {...props} /> : null}
      {active === TAB_TYPE.ANIMATE && !isCandy ? <AnimateTab {...props} /> : null}
      {active === TAB_TYPE.STRUCT && !isCandy ? <StructTab {...props} /> : null}
    </div>
  );
}

export interface TabPanProps {
  tabData: { title: string; type: string }[];
  active: string;
  setActive: Function;
}

export const TabPan = (props: PropsWithChildren<TabPanProps>) => {
  return (
    <div className={styles.container_tabs}>
      {props.tabData.map((item, index) => {
        return (
          <div
            onClick={() => {
              props.setActive(item.type);
            }}
            className={styles.container_tabs_item}
            key={index}
          >
            <span
              className={`${styles.container_tabs_item_text} ${
                props.active === item.type ? styles.container_tabs_item_active : ''
              }`}
            >
              {item.title}
            </span>
          </div>
        );
      })}
    </div>
  );
};
