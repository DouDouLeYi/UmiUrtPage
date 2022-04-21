import { Fragment, useEffect, useState } from 'react';
import type { Pen } from '@topology/core';
import { Container } from '@/pages/Sugar/candy';
import { PAGE_TYPE } from '@/pages/Sugar/helper';
import UserConfig from '@/pages/Sugar/config';
import { ArrowsAltOutlined, MinusOutlined, PlusOutlined, DownOutlined } from '#/utils/antdIcons.js';
import styles from './index.less';
import { operation, operationType } from './helper';
import emitter from '#/utils/events.js';
import { Menu, Dropdown } from 'antd';

const config = new UserConfig();
type canvasOptions = Record<string, any>;
interface ITRCanvasProps {
  otherAttribute: any;
  onChange: Function;
  pens: Pen[];
  pageType: 'preview' | 'edit';
  canvasOptions: canvasOptions;
}
const options = {
  activeColor: '#808080',
  background: '#ffffff',
  color: '#808080',
  hoverColor: '#808080',
  textColor: '#808080',
  locked: 1,
};

export default function TRCanvas(props: ITRCanvasProps) {
  const { pens, pageType, canvasOptions } = props;
  const [scaleNum, setScaleNum] = useState(1);
  config.setContext(pageType || 'preview');
  config.previewCanvasOptions = {
    ...options,
    ...canvasOptions,
  };
  useEffect(() => {
    emitter.addListener('TRCanvas_highlight', callback);
    return () => {
      emitter.removeListener('TRCanvas_highlight', callback);
    };
  }, []);
  const callback = (record: any, emitId: string) => {
    if (props?.otherAttribute?.emitId === emitId) {
      const topology = config.getTopology();
      pens.forEach((pen, index) => {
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
      topology.open();
      topology.addPens(pens);
      topology.centerView();
      if (pageType === 'preview') {
        config.onInitTopologyData({
          ...config.onCacheData(),
          locked: 1,
        });
      }
      topology.render(Infinity);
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
        {/* <Menu.Item>
          <a onClick={() => config.getTopology()?.zoomIn()}>放大</a>
        </Menu.Item>
        <Menu.Item>
          <a onClick={() => config.getTopology()?.zoomOut()}>缩小</a>
        </Menu.Item> */}
        <Menu.Item>
          <a onClick={() => operation(operationType.reset, config)}>重置</a>
        </Menu.Item>
      </Menu>
    );
  };

  return (
    <div className={styles.canvasContainer}>
      <Container
        config={config}
        context={PAGE_TYPE.PREVIEW}
        previewContainerStyle={{ width: '100%', height: 'calc(100% - 45px)' }}
        editContainerStyle={{ width: `100%` }}
      />
      <div className={styles.actionBar}>
        <ArrowsAltOutlined style={{ cursor: 'pointer' }} />
        <MinusOutlined
          style={{ cursor: 'pointer' }}
          onClick={() => {
            operation(operationType.reduce, config);
          }}
        />
        <PlusOutlined
          style={{ cursor: 'pointer' }}
          onClick={() => {
            operation(operationType.plus, config);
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
