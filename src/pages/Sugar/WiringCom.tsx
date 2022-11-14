import React, {
  useContext,
  useEffect,
  useMemo,
  useState,
  forwardRef,
  useImperativeHandle,
} from 'react';
import { Container } from './candy';
import { ConfigContext } from '@/pages/Sugar/helper';
import type { IPageProps } from './helper';
import { PAGE_TYPE } from './helper';
import { useStaticState } from '#/utils/trHooks';
import _ from 'lodash';
import wiringMqttCall from '@/pages/Sugar/wiringMqttCall';

const NewWiringCom = forwardRef((props: IPageProps, ref) => {
  const config = useContext(ConfigContext);
  const staticData = useStaticState({
    dataList: [],
    relationObj: {},
  });
  config.setContext('preview');
  if (_.isEmpty(config.globalStaticData)) {
    config.globalStaticData = { ...(props?.globalData ?? {}) };
  }
  config.isMqtt = true;
  config.isControl = props?.isControl ?? false;
  const [__, setForce] = useState(0);
  useImperativeHandle(ref, () => {
    return {
      renderIcon,
      renderAllPens,
    };
  });

  // 修改pens属性
  const renderIcon = (data: object[] = []) => {
    staticData.dataList = _.uniqBy([].concat(data, staticData.dataList), 'id');
    wiringMqttCall(config?.topology, data, staticData.relationObj, 'render');
  };

  // 修改pens属性
  const renderAllPens = (data: object[] = []) => {
    wiringMqttCall(config?.topology, data, {}, 'renderAll', true);
  };

  // 创建canvas
  const createCanvas = (data: any = {}) => {
    let obj = { locked: 1 };
    config?.topology?.setOptions({
      disableScale: true, //	禁止画布缩放
      rule: false,
      disableTranslate: true, //
    });
    try {
      obj = { ...JSON.parse(data?.draw || '{}'), ...obj };
    } catch (e) {}
    staticData.dataList = _.uniqBy(data?.data ?? [], 'id');
    config?.onInitTopologyData(_.cloneDeep(obj));
    props.getData && props.getData(config?.topology);
  };

  useMemo(() => {
    config.onForceUpdate = () => {
      setForce((v) => v + 1);
    };
    config.onControlChange = (event) => {
      props.onControlChange && props.onControlChange(event);
    };
  }, [config]);

  useEffect(() => {
    config.onChangePart = () => {
      wiringMqttCall(config?.topology, staticData.dataList, staticData.relationObj, 'renderAll');
    };
    createCanvas(props?.response || {});
  }, []);
  return (
    <div style={{ width: '100%', height: '100%' }} data-container={props.menuCode}>
      <Container
        config={config}
        context={PAGE_TYPE.PREVIEW}
        previewContainerStyle={{ width: '100%', height: '100%' }}
      />
    </div>
  );
});
export default NewWiringCom;
