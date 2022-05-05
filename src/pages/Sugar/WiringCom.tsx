import React, {
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { Container } from './candy';
import { ConfigContext } from '@/layouts/SugarLayout';
import type { IPageProps } from './helper';
import { previewData, handleTopologyData, PAGE_TYPE } from './helper';
import { useSize } from 'ahooks';
import wiringMqttCall from '@/pages/Sugar/wiringMqttCall';
import type { Timeout } from 'ahooks/es/useRequest/src/types';
import emitter from '#/utils/events.js';

const NewWiringCom = forwardRef((props: IPageProps, ref) => {
  const config = useContext(ConfigContext);
  const timer: null | Timeout = null;
  config.setContext('preview');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [force, setForce] = useState(0);

  useImperativeHandle(ref, () => {
    return {
      renderIcon,
    };
  });

  // 修改pens属性
  const renderIcon = (data: object[] = []) => {
    wiringMqttCall(config?.topology, data, 'render');
    config?.topology?.render();
    props.getData && props.getData(config?.topology);
  };

  // 创建canvas
  const createCanvas = (data: any = {}) => {
    let obj = { locked: 2 };
    config?.topology?.setOptions({
      disableScale: true, //	禁止画布缩放
      disableTranslate: true, //
    });
    try {
      obj = { ...JSON.parse(data?.draw || '{}'), ...obj };
    } catch (e) {}
    config?.onInitTopologyData(obj);
    renderIcon(data.data);
  };

  useMemo(() => {
    config.onForceUpdate = () => {
      setForce((v) => v + 1);
    };
  }, [config]);

  useEffect(() => {
    createCanvas(props?.response || {});

    config.setOptions({
      rule: false,
    });
    if (previewData) {
      handleTopologyData({
        ...previewData,
        locked: 1,
      });
    }
  }, []);
  useEffect(() => {
    emitter.addListener('onChangeMnue', _onHandleResize);
    return () => {
      emitter.removeListener('onChangeMnue', _onHandleResize);
    };
  }, []);
  const _onHandleResize = () => {
    setTimeout(() => {
      config?.topology?.resize();
    }, 500);
  };
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Container
        config={config}
        context={PAGE_TYPE.PREVIEW}
        previewContainerStyle={{ width: '100%', height: '100%' }}
      />
    </div>
  );
});
export default NewWiringCom;
