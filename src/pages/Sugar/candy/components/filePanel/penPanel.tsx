import type { PropsWithChildren } from 'react';
import React, { useState, Fragment } from 'react';
import styles from './index.less';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel/index';
import DataTab from '@/pages/Sugar/candy/components/filePanel/components/dataTab';
import EventTab from '@/pages/Sugar/candy/components/filePanel/components/eventTab';
import StyleTab from '@/pages/Sugar/candy/components/filePanel/components/styleTab';
import StructTab from '@/pages/Sugar/candy/components/filePanel/components/structTab';
import AnimateTab from '@/pages/Sugar/candy/components/filePanel/components/AnimateTab';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';

const TAB_TYPE = {
  STYLE: 'style',
  DATA: 'data',
  EVENT: 'event',
  STRUCT: 'struct',
  ANIMATE: 'animate',
};

export default function PenPanel(props: PropsWithChildren<PanelProps>) {
  const [active, setActive] = useState(TAB_TYPE.STYLE);
  const tabData = (operationType: undefined | OPERATION_TYPE) => {
    switch (operationType) {
      case OPERATION_TYPE.DIAGRAM:
        return [
          { title: '外观', type: TAB_TYPE.STYLE },
          { title: '属性', type: TAB_TYPE.DATA },
          { title: '事件', type: TAB_TYPE.EVENT },
          { title: '动效', type: TAB_TYPE.ANIMATE },
          { title: '结构', type: TAB_TYPE.STRUCT },
        ];
      default:
        return [
          { title: '外观', type: TAB_TYPE.STYLE },
          { title: '属性', type: TAB_TYPE.DATA },
        ];
    }
  };
  return (
    <Fragment>
      {(props?.operationType as OPERATION_TYPE) in OPERATION_TYPE ? (
        <div className={styles.container}>
          <TabPan tabData={tabData(undefined)} active={active} setActive={setActive} />
          {active === TAB_TYPE.STYLE ? <StyleTab {...props} /> : null}
          {active === TAB_TYPE.DATA ? <DataTab {...props} state={props.state} /> : null}
        </div>
      ) : (
        <div className={styles.container}>
          <TabPan tabData={tabData(OPERATION_TYPE.DIAGRAM)} active={active} setActive={setActive} />
          {active === TAB_TYPE.STYLE ? <StyleTab {...props} /> : null}
          {active === TAB_TYPE.DATA ? <DataTab {...props} state={props.state} /> : null}
          {active === TAB_TYPE.EVENT ? <EventTab {...props} /> : null}
          {active === TAB_TYPE.ANIMATE ? <AnimateTab {...props} /> : null}
          {active === TAB_TYPE.STRUCT ? <StructTab {...props} /> : null}
        </div>
      )}
    </Fragment>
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
