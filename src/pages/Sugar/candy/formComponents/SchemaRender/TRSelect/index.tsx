import React, { useState, useEffect } from 'react';
import { Select } from 'antd';
import Message from '#/components/Message';
import type { Iprops } from '../../helper';
import { getSelectOptionsApi } from '@/services/sugar';
import BaseComponent from '../BaseComponent';
import TRLabel from '../TRLabel';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import type { valueType } from 'antd/lib/statistic/utils';
import type { SizeType } from 'antd/lib/config-provider/SizeContext';
const { Option } = Select;

interface TRSelectType extends Iprops {
  options?: optionsType[];
  response?: responseType;
  optionsField?: { cValue: string; cLabel: string };
  value?: any;
  onChange?: Function;
  size?: SizeType;
  placeholder?: string;
}
interface optionsType {
  value: string;
  label: string;
}
interface responseType {
  dicUrl: string;
  dicMethod: 'POST' | 'GET';
  otherParams: Object;
}
export const SelectComp: React.FC<TRSelectType> = (props) => {
  const {
    options = [],
    response = { dicUrl: '', dicMethod: 'GET', otherParams: {} },
    optionsField = { cValue: 'value', cLabel: 'label' },
    otherAttribute = {},
    value,
    onChange,
    size,
    placeholder,
    label = '',
  } = props;
  const [selectData, setSelectData] = useState<optionsType[]>([]);
  useEffect(() => {
    getSelectData();
  }, []);
  const getSelectData = () => {
    if (response?.dicUrl?.length > 0) {
      onFetchStation();
    } else {
      setSelectData(options);
    }
  };
  const onFetchStation = async () => {
    const res = await getSelectOptionsApi(response.dicUrl, response.dicMethod, {
      ...response.otherParams,
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      setSelectData(res?.list);
    } else {
      Message.error(res?.message ?? '系统异常');
      setSelectData([]);
    }
  };
  if (props.formContext === 'preview') {
    return <TRLabel {...props} />;
  }

  const _handleChange = (value: valueType) => {
    onChange?.(value);
  };

  return (
    <Select
      {..._.omit(otherAttribute, ['rules'])}
      value={value}
      onChange={_handleChange}
      size={size}
      placeholder={placeholder || `请选择${label}`}
    >
      {selectData.map((item) => (
        <Option value={item[optionsField.cValue]} key={item[optionsField.cValue]}>
          {item[optionsField.cLabel]}
        </Option>
      ))}
    </Select>
  );
};

// form 表单包裹组件
export const TRSelect = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <SelectComp {...props} />
    </BaseComponent>
  );
};
export default TRSelect;
