import type { PropsWithChildren } from 'react';
import React, { useState } from 'react';
import styles from './index.less';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel/index';
import { TabPan } from '@/pages/Sugar/candy/components/filePanel/penPanel';
import StructTab from '@/pages/Sugar/candy/components/filePanel/components/structTab';

const TAB_TYPE: Record<string, 'panel' | 'struct'> = {
  STRUCT: 'struct',
  PANEL: 'panel',
};

const NodeAlign: { value: string; desc: string }[] = [
  { value: 'left', desc: '左对齐' },
  { value: 'right', desc: '右对齐' },
  { value: 'top', desc: '顶部对齐' },
  { value: 'bottom', desc: '底部对齐' },
  { value: 'center', desc: '垂直居中' },
  { value: 'middle', desc: '水平居中' },
  { value: 'between', desc: '两端对齐' },
];

export default function MultiPanel(props: PropsWithChildren<PanelProps>) {
  const topology = props.config.getTopology();
  const [active, setActive] = useState<string>(TAB_TYPE.PANEL);
  const tabData: { title: string; type: string }[] = [
    { title: '外观', type: TAB_TYPE.PANEL },
    { title: '结构', type: TAB_TYPE.STRUCT },
  ];

  return (
    <div className={styles.container}>
      <TabPan tabData={tabData} active={active} setActive={setActive} />
      {active === TAB_TYPE.STRUCT ? <StructTab {...props} /> : null}
      {active === TAB_TYPE.PANEL ? (
        <React.Fragment>
          <div className={styles.title} style={{ borderBottom: 'none' }}>
            对齐
          </div>
          {NodeAlign.map((n: { value: string; desc: string }) => {
            return (
              <label
                key={n.value}
                className={styles.align}
                title={n.desc}
                onClick={() => {
                  if (n.value === 'between') {
                    topology?.spaceBetween(
                      topology?.store.active || [],
                      topology?.canvas.activeRect.width,
                    );
                  } else {
                    topology?.alignNodes(n.value, topology?.store.active || []);
                  }
                }}
              >
                {n.value === 'between' ? (
                  <i className={'iconfont icon-mind'} />
                ) : (
                  <i className={`iconfont icon-align-${n.value}`} />
                )}
              </label>
            );
          })}
        </React.Fragment>
      ) : null}
    </div>
  );
}
