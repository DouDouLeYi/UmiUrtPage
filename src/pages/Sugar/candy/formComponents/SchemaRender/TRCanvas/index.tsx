import { Fragment, useEffect, useState } from 'react';
import type { Pen } from '@topology/core';
import { Container } from '@/pages/Sugar/candy';
import { PAGE_TYPE } from '@/pages/Sugar/helper';
import UserConfig from '@/pages/Sugar/config';
import { ArrowsAltOutlined, MinusOutlined, PlusOutlined, DownOutlined } from '#/utils/antdIcons.js';
import styles from './index.less';
import { operation, operationType } from './helper';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import emitter from '#/utils/events.js';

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
          topology?.setValue({ id: pen.id, iconColor: '#ff0000' });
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
      topology?.on('scaleFn', scaleChange);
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
  }, [config.topology]);

  const scaleChange = () => {
    const scaleData = config.getTopology()?.data()?.scale || 1;
    setScaleNum(scaleData);
  };

  const editSVG = async () => {
    const obj = {
      column: [
        {
          type: 'trCanvas',
          id: 'stepI123d',
          label: 'IOT相关:',
          span: 24,
          pens: pens,
          pageType: 'edit',
          canvasOptions: {
            activeColor: '#808080',
            background: '#ffffff',
            color: '#808080',
            hoverColor: '#808080',
            textColor: '#808080',
            locked: 1,
          },
        },
      ],
      initialValue: {},
      staticParams: {
        modalWidth: '800px',
      },
    };
    const res = await modalRender.show(obj);
    console.log(res);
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
        <ArrowsAltOutlined
          style={{ cursor: 'pointer' }}
          onClick={() => {
            editSVG();
          }}
        />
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
