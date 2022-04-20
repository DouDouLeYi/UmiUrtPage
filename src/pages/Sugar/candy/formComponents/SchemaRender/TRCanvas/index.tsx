import { Fragment, useEffect, useState } from 'react';
import type { Pen } from '@topology/core';
import { Container } from '@/pages/Sugar/candy';
import { PAGE_TYPE } from '@/pages/Sugar/helper';
import UserConfig from '@/pages/Sugar/config';
import { ArrowsAltOutlined, MinusOutlined, PlusOutlined, DownOutlined } from '#/utils/antdIcons.js';
import styles from './index.less';
import { operation, operationType } from './helper';

const config = new UserConfig();

interface ITRCanvasProps {
  onChange: Function;
  pens: Pen[];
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
  const { pens } = props;
  const [scaleNum, setScaleNum] = useState(1);
  config.setContext('preview');
  config.previewCanvasOptions = options;
  useEffect(() => {
    const topology = config.getTopology();
    if (topology) {
      // console.log(topology);
      topology?.on('scaleFn', scaleChange);
      topology.open();
      topology.addPens(pens);
      topology.fitView();
      config.onInitTopologyData({
        ...config.onCacheData(),
        locked: 10,
      });
      topology.render(Infinity);
    }
  }, [config.topology]);

  const scaleChange = () => {
    const scaleData = config.getTopology()?.data()?.scale || 1;
    setScaleNum(scaleData);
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
        <DownOutlined style={{ cursor: 'pointer' }} />
      </div>
    </div>
  );
}
