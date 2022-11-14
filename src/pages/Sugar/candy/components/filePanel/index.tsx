import type { PropsWithChildren } from 'react';
import React, { useState } from 'react';
import type { UserConfig } from '../../../config';
import { Input, Button, Switch } from 'antd';
import styles from './index.less';
import type { TypesettingProps } from './helper';
import { TypesettingList } from './helper';
import ColorPicker from './components/colorpicker';
import StructTab from '@/pages/Sugar/candy/components/filePanel/components/structTab';
import { TabPan } from './penPanel';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';

export interface IState {
  deptNum?: string | undefined;
  action?: string | undefined;
  id?: number | undefined;
  description?: string | undefined;
  isLoading?: boolean | undefined;
}
export interface PanelProps {
  config: UserConfig;
  state?: IState | null | undefined;
  operationType?: OPERATION_TYPE;
}

const TAB_TYPE: Record<string, 'panel' | 'struct'> = {
  STRUCT: 'struct',
  PANEL: 'panel',
};
export default function FilePanel(props: PropsWithChildren<PanelProps>) {
  const topology = props.config.getTopology();
  if (!topology) return null;
  const [layoutData, setLayoutData] = React.useState(
    props.config.onGetDataFormCache('layout') || {
      width: undefined,
      space: 30,
    },
  );
  const [__, setForce] = useState(0);
  const [active, setActive] = useState<string>(TAB_TYPE.PANEL);
  const tabData: { title: string; type: string }[] = [
    { title: '外观', type: TAB_TYPE.PANEL },
    { title: '结构', type: TAB_TYPE.STRUCT },
  ];
  // @ts-ignore
  const { name, division, lineWidth } = topology.data() || {};
  return (
    <div className={styles.container}>
      <TabPan tabData={tabData} active={active} setActive={setActive} />
      {active === TAB_TYPE.PANEL ? (
        <React.Fragment>
          <div className={styles.cell}>
            <label>{`文件名：`}</label>
            <Input
              value={name}
              size={'small'}
              onChange={(event) => {
                if (topology?.store.data) {
                  // @ts-ignore
                  topology.store.data.name = event.target.value;
                  setForce((v) => v + 1);
                }
              }}
            />
          </div>
          {props.config.operationType === OPERATION_TYPE.DIAGRAM ? (
            <div className={styles.cell}>
              <label style={{ color: 'red', fontWeight: 'bold' }}>{`是否开启分图：`}</label>
              <Switch
                // @ts-ignore
                checked={division ?? true}
                onChange={(e: boolean) => {
                  // @ts-ignore
                  topology.store.data.division = e;
                  setForce((v) => v + 1);
                }}
              />
            </div>
          ) : null}
          <div className={styles.cell}>
            <label>{`背景颜色：`}</label>
            <ColorPicker
              color={topology?.getOptions().background || '#fff'}
              onChange={(c: string) => {
                props.config.setOptions({ background: c });
              }}
            />
          </div>
          <div className={styles.cell}>
            <label>{`网格：`}</label>
            <Switch
              checked={topology?.getOptions().grid ?? false}
              onChange={(e: boolean) => {
                props.config.setOptions({ grid: e });
              }}
            />
          </div>
          <div className={styles.cell}>
            <label>{`网格颜色：`}</label>
            <ColorPicker
              color={topology?.getOptions().gridColor || '#000'}
              onChange={(c: string) => {
                props.config.setOptions({ gridColor: c });
              }}
            />
          </div>
          <div className={styles.cell}>
            <label>{`标尺：`}</label>
            <Switch
              checked={topology?.getOptions().rule ?? true}
              onChange={(e: boolean) => {
                props.config.setOptions({ rule: e });
              }}
            />
          </div>
          <div className={styles.cell}>
            <label>{`标尺颜色：`}</label>
            <ColorPicker
              color={topology?.getOptions().ruleColor || '#000'}
              onChange={(c: string) => {
                props.config.setOptions({ ruleColor: c });
              }}
            />
          </div>
          <div className={styles.cell}>
            <label>{`线条宽度：`}</label>
            <Input
              size={'small'}
              type={'number'}
              value={lineWidth}
              onChange={(e) => {
                // @ts-ignore
                topology.store.data.lineWidth = event.target.value;
                setForce((v) => v + 1);
              }}
            />
          </div>
          <div className={styles.title}>排版</div>
          {TypesettingList.map((n: TypesettingProps) => {
            return (
              <div key={n.keyVal} className={styles.cell}>
                <label>{`${n.title}：`}</label>
                <Input
                  size={'small'}
                  type={'number'}
                  value={layoutData[n.keyVal]}
                  onChange={(e) => {
                    const uData = { ...layoutData, [n.keyVal]: e.target.value };
                    setLayoutData(uData);
                    props.config.updateCache({ layout: uData });
                  }}
                />
              </div>
            );
          })}
          <div className={`${styles.cell} ${styles.middle}`}>
            <Button
              className={styles.button}
              type={'primary'}
              onClick={() => {
                const topology = props.config.getTopology();
                if (topology) {
                  topology.layout(undefined, Number(layoutData.width), Number(layoutData.space));
                }
              }}
            >
              开始排版
            </Button>
          </div>
          <div>
            <div className={styles.title}>小提示</div>
            <ul className={styles.tip}>
              <li>方向键：控制节点移动5个像素</li>
              <li>Ctrl + 方向键：控制节点移动1个像素</li>
              <li>Ctrl + 鼠标移动：移动整个画布</li>
              {[OPERATION_TYPE.PRIMITIVES, OPERATION_TYPE.UNIT].includes(
                props.config.operationType,
              ) ? null : (
                <li>Ctrl + 鼠标滚轮：缩放</li>
              )}
            </ul>
          </div>
        </React.Fragment>
      ) : null}
      {active === TAB_TYPE.STRUCT ? <StructTab config={props.config} isGlobal={true} /> : null}
    </div>
  );
}
