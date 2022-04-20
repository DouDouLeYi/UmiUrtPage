import { Fragment, useEffect } from 'react';
import type { Pen } from '@topology/core';
import { Container } from '@/pages/Sugar/candy';
import { PAGE_TYPE } from '@/pages/Sugar/helper';
import UserConfig from '@/pages/Sugar/config';
import { ArrowsAltOutlined, MinusOutlined, PlusOutlined, DownOutlined } from '#/utils/antdIcons.js';
import styles from './index.less';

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
  config.setContext('preview');
  console.log(config);
  // config.topology?.setBackgroundColor('#1890ff');
  config.topology?.addPens(pens);
  config.previewCanvasOptions = options;
  config.topology?.fitView();
  config.topology?.render(Infinity);

  useEffect(() => {
    return () => config.topology?.destroy();
  }, []);

  return (
    <div className={styles.canvasContainer}>
      <Container
        config={config}
        context={PAGE_TYPE.PREVIEW}
        previewContainerStyle={{ width: '100%', height: 'calc(100% - 45px)' }}
        editContainerStyle={{ width: `100%` }}
      />
      <div className={styles.actionBar}>
        <ArrowsAltOutlined />
        <MinusOutlined />
        <PlusOutlined />
        <span>100%</span>
        <DownOutlined />
      </div>
    </div>
  );
}
