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
import { UserConfig } from './helper';
import type { Options } from '@topology/core';
import BaseComponent from '../BaseComponent';
import type { Iprops } from '../../helper';
import { useDebounceFn } from 'ahooks';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import { config as sugarConfig } from '@/pages/Sugar/helper';

const config = new UserConfig();

interface ITRCanvasProps {
  otherAttribute: any;
  onChange: Function;
  pens: AssemblyItemProps[] | string;
  canvasOptions: Options;
}

export default function TRCanvas(props: Iprops & ITRCanvasProps) {
  const [scaleNum, setScaleNum] = useState(1);
  const [visibility, setVisibility] = useState(false);
  const [pageProps, setPageProps] = useState<Iprops & ITRCanvasProps>(props);
  const [spanProps] = useState<number>(props?.span || 24);

  if (props.formContext === 'preview') return null;

  const { run } = useDebounceFn(
    () => {
      config?.topology?.resize();
      config.onCenterView();
    },
    { wait: 500 },
  );
  useEffect(() => {
    emitter.addListener('TRCanvas_highlight', callback);
    emitter.addListener('changePens', penCallback);
    return () => {
      emitter.removeListener('TRCanvas_highlight', callback);
      emitter.removeListener('changePens', penCallback);
    };
  }, []);
  const callback = (record: any, emitId: string) => {
    if (props?.otherAttribute?.emitId === emitId) {
      const topology = config.getTopology();
      topology?.delete([config.highlightPen(undefined)]);
      const pens = topology?.data()?.pens;
      pens?.forEach((pen) => {
        if (record?.id === pen?.id) {
          topology?.addPen(config.highlightPen(pen as AssemblyItemProps));
        }
      });
      topology?.render(Infinity);
    }
  };
  const penCallback = (pen, emitId) => {
    if (props?.otherAttribute?.emitId === emitId) {
      config.onClearTopology();
      config.onAddTopologyPens(pen);
    }
  };
  useEffect(() => {
    const topology = config.getTopology();
    if (topology) {
      topology?.on('scale', scaleChange);
    }
    return () => {
      topology?.off('scale', scaleChange);
    };
  }, [config.topology]);

  const scaleChange = () => {
    const scaleData = config.getTopology()?.data()?.scale || 1;
    setScaleNum(scaleData);
  };

  const menu = () => {
    return (
      <Menu>
        <Menu.Item>
          <a onClick={() => config.onCenterView()}>居中</a>
        </Menu.Item>
      </Menu>
    );
  };
  const cRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cRef.current) {
      let pens: any = [];
      if (props?.pens === 'actionPen') {
        pens = sugarConfig.getTopology()?.store?.active ?? [];
      } else {
        pens = props?.pens ?? [];
      }
      config.onInitTopology(cRef.current as HTMLElement, props?.canvasOptions ?? {}, pens);
    } else {
      config.onDestroyTopology();
    }
    return () => {
      config.onDestroyTopology();
    };
  }, []);
  return (
    <BaseComponent {...pageProps}>
      <div className={styles.container}>
        <div
          ref={cRef}
          id="canvasContainer"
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
              config.onReduce();
            }}
          />
          <PlusOutlined
            style={{ cursor: 'pointer' }}
            onClick={() => {
              config.onPlus();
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
