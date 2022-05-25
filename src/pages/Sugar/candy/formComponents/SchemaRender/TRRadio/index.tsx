import React, { useState, useEffect } from 'react';
import { Radio, Space } from 'antd';
import Message from '#/components/Message';
import type { Iprops } from '../../helper';
import { getSelectOptionsApi } from '@/services/sugar';
import BaseComponent from '../BaseComponent';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import type { valueType } from 'antd/lib/statistic/utils';
import type { SizeType } from 'antd/lib/config-provider/SizeContext';
import styles from '../../index.less';
import emitter from '#/utils/events.js';

interface TRSelectType extends Iprops {
  options?: optionsType[];
  response?: responseType;
  optionsField?: { cValue: string; cLabel: string };
  value?: any;
  onChange?: Function;
  size?: SizeType;
  id: string;
  defaultValue: any;
}
interface optionsType {
  value: string;
  label: string;
}
interface responseType {
  dicUrl: string;
  dicMethod: 'POST' | 'GET';
  otherParams: Object;
  disKey?: Record<string, any>;
}

export const RadioComp: React.FC<TRSelectType> = (props) => {
  const {
    options = [],
    response = { dicUrl: '', dicMethod: 'GET', otherParams: {}, disKey: {} },
    otherAttribute = {},
    value,
    onChange,
  } = props;
  const isView = props.formContext === 'preview';
  const [radioData, setRadioData] = useState<optionsType[]>([]);
  useEffect(() => {
    getSelectData();
    setTimeout(() => {
      emitter.emit('isHidden', props.defaultValue, props?.otherAttribute?.emitId);
    }, 300);
  }, []);

  const getSelectData = () => {
    if (response?.dicUrl?.length > 0) {
      onFetchStation();
    } else {
      setRadioData(options);
    }
  };

  const onFetchStation = async () => {
    const res = await getSelectOptionsApi(response.dicUrl, response.dicMethod, {
      ...response.otherParams,
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      setRadioData(res?.[response?.disKey?.key] || res?.list);
    } else {
      Message.error(res?.message ?? '系统异常');
      setRadioData([]);
    }
  };

  const _handleChange = (value: valueType) => {
    if (props?.otherAttribute?.emitId)
      emitter.emit('isHidden', value, props?.otherAttribute?.emitId);
    onChange?.(value);
  };
  return (
    <div className={isView ? styles.dis_select : null}>
      <Radio.Group
        onChange={(e) => _handleChange(e.target.value)}
        value={value}
        disabled={isView}
        {..._.omit(otherAttribute, ['rules'])}
      >
        <Space direction="vertical">
          {radioData.map((item) => {
            return (
              <Radio key={item.value} value={item.value}>
                {item.label}
              </Radio>
            );
          })}
        </Space>
      </Radio.Group>
    </div>
  );
};

// form 表单包裹组件
const TRSelect = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <RadioComp defaultValue={undefined} {...props} />
    </BaseComponent>
  );
};
export default TRSelect;
