import { useEffect, useState, useRef } from 'react';
import {
  ArrowsAltOutlined,
  MinusOutlined,
  PlusOutlined,
  DownOutlined,
  ShrinkOutlined,
} from '#/utils/antdIcons.js';
import styles from './index.less';
import emitter from '#/utils/events.js';
import { Menu, Dropdown } from 'antd';
import BaseComponent from '../BaseComponent';
import type { Iprops } from '../../helper';
import { useDebounceFn } from 'ahooks';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import type { Options } from '@topology/core';
import { Topology } from '@topology/core';
import { flowPens } from '@topology/flow-diagram';
import { activityDiagram } from '@topology/activity-diagram';
import { classPens } from '@topology/class-diagram';
import { sequencePens, sequencePensbyCtx } from '@topology/sequence-diagram';
import { highlightPen, onAddTopologyPens, onReduce, onPlus, canvasOptions } from './helper';
import {
  AntdSelect,
  ControlHandle,
  DeviceCommunistatus,
  ProcessCircle,
  ReturnButton,
  SingleItem,
  DeviceInformation,
  UnitValue,
  Beeline,
  TagUnit,
  DynamicRighk,
} from '@/pages/Sugar/candy/registerComp/index';
import registerNode, { clearNodes } from '@/pages/Sugar/candy/plugs/registerNode';
import { config } from '@/pages/Sugar/helper';

interface ITRCanvasProps {
  otherAttribute: any;
  onChange: Function;
  pens: AssemblyItemProps[] | string;
  canvasOptions: Options;
}

export default function TRCanvas(props: Iprops & ITRCanvasProps) {
  let topology: any = null;
  const cRef = useRef<HTMLDivElement>(null);
  const [scaleNum, setScaleNum] = useState(config?.currentScale ?? 1);
  const [visibility, setVisibility] = useState(false);
  const [pageProps, setPageProps] = useState<Iprops & ITRCanvasProps>(props);
  const [spanProps] = useState<number>(props?.span || 24);

  if (props.formContext === 'preview') return null;

  const { run } = useDebounceFn(
    () => {
      topology?.resize();
      topology?.centerView();
    },
    { wait: 500 },
  );
  useEffect(() => {
    emitter.addListener('TRCanvas_highlight', callback);
    emitter.addListener('changePens', penCallback);
    emitter.addListener('tRCanvasResetScale', onScale);
    return () => {
      emitter.removeListener('TRCanvas_highlight', callback);
      emitter.removeListener('changePens', penCallback);
      emitter.removeListener('tRCanvasResetScale', onScale);
    };
  }, []);
  const callback = (record: any, emitId: string) => {
    if (props?.otherAttribute?.emitId === emitId) {
      topology?.delete([highlightPen(topology, undefined, emitId)]);
      const pens = topology?.data()?.pens;
      pens?.forEach((pen) => {
        if (record?.id === pen?.id) {
          topology?.addPen(highlightPen(topology, pen as AssemblyItemProps, emitId));
        }
      });
      topology?.render(Infinity);
    }
  };
  const penCallback = (pen, emitId) => {
    if (props?.otherAttribute?.emitId === emitId) {
      topology?.clear();
      onAddTopologyPens(topology, pen);
    }
  };

  const scaleChange = () => {
    const scaleData = topology?.data()?.scale ?? 1;
    setScaleNum(scaleData);
  };

  const menu = () => {
    return (
      <Menu>
        <Menu.Item>
          <a onClick={() => topology?.centerView()}>居中</a>
        </Menu.Item>
      </Menu>
    );
  };

  useEffect(() => {
    if (cRef.current) {
      topology = new Topology(cRef.current, { ...canvasOptions, ...props });
      topology?.register(flowPens());
      topology?.register(activityDiagram());
      topology?.register(classPens());
      topology?.register(sequencePens());
      topology?.registerCanvasDraw(sequencePensbyCtx());
      topology?.registerCanvasDraw({ processCircle: ProcessCircle }); // canvas组件
      topology?.registerCanvasDraw({ deviceInformation: DeviceInformation }); // canvas组件
      topology?.registerCanvasDraw({ unitValue: UnitValue }); // 单位数值 canvas组件
      topology?.registerCanvasDraw({ beeline: Beeline }); // 直线
      topology?.registerCanvasDraw({ tagUnit: TagUnit }); // 直线
      topology?.registerCanvasDraw({ dynamicRighk: DynamicRighk }); // 右键可控icon组件
      topology?.register({
        // @ts-ignore
        antdSelect: registerNode(AntdSelect),
        // @ts-ignore
        returnButton: registerNode(ReturnButton),
        // @ts-ignore
        singleitem: registerNode(SingleItem),
        // @ts-ignore
        deviceStatus: registerNode(DeviceCommunistatus),
        // @ts-ignore
        controlHandle: registerNode(ControlHandle),
      });
      // 打开文件
      topology.open({ locked: 1, pens: props?.pens ?? [] });
      topology?.on('scale', scaleChange);
      topology?.fitView();
    }
  }, []);

  const onScale = (scale = 1) => {
    topology?.scale(scale);
    topology?.centerView();
  };

  return (
    <BaseComponent {...pageProps}>
      <div className={styles.container}>
        <div
          ref={cRef}
          className={styles.canvasContainer}
          style={{ width: `100%`, height: 'calc(100% - 45px)' }}
        />
        <div className={styles.actionBar}>
          <div
            style={{ cursor: 'pointer' }}
            onClick={() => {
              emitter.emit('globalHide', visibility, props?.otherAttribute?.emitId || '');
              emitter.emit(
                'setOkButtonProps',
                visibility ? { disabled: false } : { disabled: true },
                props?.otherAttribute?.emitId || '',
              );
              setVisibility(!visibility);
              setPageProps({ ...props, span: visibility ? spanProps : 24 });
              run();
            }}
          >
            {visibility ? <ArrowsAltOutlined /> : <ShrinkOutlined />}
          </div>
          <MinusOutlined
            style={{ cursor: 'pointer' }}
            onClick={() => {
              onReduce(topology);
            }}
          />
          <PlusOutlined
            style={{ cursor: 'pointer' }}
            onClick={() => {
              onPlus(topology);
            }}
          />
          <span style={{ width: '35px' }}>{(scaleNum * 100).toFixed()}%</span>
          <Dropdown overlay={menu}>
            <DownOutlined style={{ cursor: 'pointer' }} />
          </Dropdown>
        </div>
      </div>
    </BaseComponent>
  );
}
