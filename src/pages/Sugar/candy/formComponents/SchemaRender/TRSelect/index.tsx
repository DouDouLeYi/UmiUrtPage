import React, { useState, useEffect } from 'react';
import { Select } from 'antd';
import Message from '#/components/Message';
import type { Iprops } from '../../helper';
import { getSelectOptionsApi } from '@/services/sugar';
import BaseComponent from '../BaseComponent';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import type { SizeType } from 'antd/lib/config-provider/SizeContext';
const { Option } = Select;
import { config } from '@/pages/Sugar/helper';
import styles from '../../index.less';

interface TRSelectType extends Iprops {
  options?: optionsType[];
  response?: responseType;
  optionsField?: { cValue: string; cLabel: string };
  value?: any;
  onChange?: Function;
  size?: SizeType;
  placeholder?: string;
  optionsProps?: propsType;
  id: string;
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
  getGlobal: boolean;
  staticOption?: Record<string, any>[];
}

interface propsType {
  label: string;
  value: string;
}
export const SelectComp: React.FC<TRSelectType> = (props) => {
  const {
    options = [],
    response = {
      dicUrl: '',
      dicMethod: 'GET',
      otherParams: {},
      disKey: {},
      getGlobal: false,
      staticOption: [],
    },
    optionsField = { cValue: 'value', cLabel: 'label' },
    otherAttribute = {},
    value,
    onChange,
    placeholder,
    label = '',
    optionsProps,
  } = props;
  const [selectData, setSelectData] = useState<optionsType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const isView = props.formContext === 'preview';
  useEffect(() => {
    getSelectData();
  }, []);

  const getSelectData = () => {
    if (response.getGlobal) {
      getGlobalData();
    } else {
      if (response?.dicUrl?.length > 0) {
        onFetchStation();
      } else {
        setSelectData(options);
      }
    }
  };

  const getGlobalData = () => {
    setSelectData(config.tianrunObj[response.dicUrl] || []);
  };

  const onFetchStation = async () => {
    setLoading(true);
    const res = await getSelectOptionsApi(response.dicUrl, response.dicMethod, {
      ...response.otherParams,
    });
    setLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setSelectData([
        ...(response?.staticOption ?? []),
        ...(res?.[response?.disKey?.key] ?? res?.list ?? []),
      ]);
    } else {
      Message.error(res?.message ?? '系统异常');
      //@ts-ignore
      setSelectData(response?.staticOption ?? []);
    }
  };

  const _handleChange = (value, option) => {
    onChange?.(value);
    if (otherAttribute?.disDesc?.id) {
      props.form.setFieldsValue({
        [otherAttribute.disDesc.id]: option.label,
      });
    }
  };
  if (loading && (otherAttribute?.overload ?? false)) {
    return (
      <Select
        {..._.omit(otherAttribute, ['rules'])}
        placeholder={placeholder || `请选择${label}`}
        size={'small'}
        loading={loading}
        value={undefined}
      />
    );
  }
  return (
    <div className={isView ? styles.dis_select : null}>
      <Select
        {..._.omit(otherAttribute, ['rules'])}
        value={value}
        onChange={_handleChange}
        size={'small'}
        placeholder={placeholder || `请选择${label}`}
        disabled={isView}
        filterOption={(input, option) => {
          return (
            (option?.label as string)?.toLowerCase()?.indexOf?.(input?.toLowerCase() ?? '') >= 0
          );
        }}
        loading={loading}
      >
        {selectData.map((item) => {
          return (
            <Option
              value={optionsProps?.value ? item[optionsProps.value] : item[optionsField.cValue]}
              key={optionsProps?.value ? item[optionsProps.value] : item[optionsField.cValue]}
              label={optionsProps?.label ? item[optionsProps.label] : item[optionsField.cLabel]}
            >
              {optionsProps?.label ? item[optionsProps.label] : item[optionsField.cLabel]}
            </Option>
          );
        })}
      </Select>
    </div>
  );
};

// form 表单包裹组件
const TRSelect = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <SelectComp {...props} />
    </BaseComponent>
  );
};
export default TRSelect;
