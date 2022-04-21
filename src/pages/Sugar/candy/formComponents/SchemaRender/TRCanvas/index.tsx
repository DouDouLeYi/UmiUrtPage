import { Fragment, useEffect, useState, useRef } from 'react';
import { ArrowsAltOutlined, MinusOutlined, PlusOutlined, DownOutlined } from '#/utils/antdIcons.js';
import styles from './index.less';
import emitter from '#/utils/events.js';
import { Menu, Dropdown } from 'antd';

import { UserConfig } from './helper';
import type { Options, Pen } from '@topology/core';

const config = new UserConfig();

interface ITRCanvasProps {
  otherAttribute: any;
  onChange: Function;
  pens: Pen[];
  pageType: 'preview' | 'edit';
  canvasOptions: Options;
}

export default function TRCanvas(props: ITRCanvasProps) {
  const { pens, pageType, canvasOptions } = props;
  const [scaleNum, setScaleNum] = useState(1);
  // config.setContext(pageType || 'preview');
  // config.previewCanvasOptions = {
  //   ...options,
  //   ...canvasOptions,
  // };
  useEffect(() => {
    emitter.addListener('TRCanvas_highlight', callback);
    return () => {
      emitter.removeListener('TRCanvas_highlight', callback);
      config.onDestroyTopology();
    };
  }, []);
  const callback = (record: any, emitId: string) => {
    if (props?.otherAttribute?.emitId === emitId) {
      const topology = config.getTopology();
      props.pens.forEach((pen, index) => {
        if (record.rowIndex === index) {
          topology?.setValue({ id: pen.id, iconColor: '#ff0000', backupIconColor: pen.iconColor });
        } else {
          topology?.setValue({ id: pen.id, iconColor: '#808080' });
        }
      });
      topology?.render(Infinity);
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
      config.onInitTopology(cRef.current as HTMLElement, props?.canvasOptions || {}, props.pens);
    } else {
      config.onDestroyTopology();
    }
    return () => {
      config.onDestroyTopology();
    };
  }, []);
  return (
    <div className={styles.canvasContainer}>
      <div ref={cRef} id="canvasContainer" style={{ width: `100%`, height: 'calc(100% - 45px)' }} />
      <div className={styles.actionBar}>
        <ArrowsAltOutlined style={{ cursor: 'pointer' }} />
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
        <span>{(scaleNum * 100).toFixed()}%</span>
        <Dropdown overlay={menu}>
          <DownOutlined style={{ cursor: 'pointer' }} />
        </Dropdown>
      </div>
    </div>
  );
}
