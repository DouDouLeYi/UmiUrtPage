import React, { useState, useEffect } from 'react';
import { Select } from 'antd';
import Message from '#/components/Message';
import type { Iprops } from '../../helper';
import { getSelectOptionsApi, getAssetByThirdclass } from '@/services/sugar';
import BaseComponent from '../BaseComponent';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import type { SizeType } from 'antd/lib/config-provider/SizeContext';
import { config } from '@/pages/Sugar/helper';
import styles from '../../index.less';
import { history } from 'umi';

const Option = Select.Option;

interface TRSelectType extends Iprops {
  options?: optionsType[];
  response?: responseType;
  optionsField?: { cValue: string; cLabel: string };
  value?: any;
  onChange?: Function;
  size?: SizeType;
  placeholder?: string;
  id: string;
  callbackResetFields: Function;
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
  getGlobal: boolean | string;
  staticOption?: Record<string, any>[];
  echoResetFields: Record<string, any>;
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
      echoResetFields: {},
    },
    optionsField = { cValue: 'value', cLabel: 'label' },
    otherAttribute = {},
    value,
    onChange,
    placeholder,
    label = '',
  } = props;
  const [selectData, setSelectData] = useState<optionsType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const isView = props.formContext === 'preview';
  useEffect(() => {
    getSelectData();
  }, []);

  const getSelectData = () => {
    if (response?.getGlobal) {
      switch (response.getGlobal) {
        case 'getAssetByThirdclass':
          _onGetAssetByThirdclass();
          break;
        case true:
          getGlobalData();
          break;
        default:
          break;
      }
    } else {
      if (response?.dicUrl?.length > 0) {
        onFetchStation();
      } else {
        setSelectData(options);
      }
    }
  };
  const _onGetAssetByThirdclass = async () => {
    const deviceType = props?.otherAttribute?.deviceType ?? '';
    const params = {
      //@ts-ignore
      farm_num: history?.location?.state?.deptNum ?? '',
      device_type: [deviceType],
    };
    if (!_.isEmpty(config.tianrunObj.assetByThirdclass?.[deviceType])) {
      setLoading(true);
      setSelectData(config.tianrunObj.assetByThirdclass?.[deviceType]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const res = await getAssetByThirdclass(params);
    setLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setSelectData(res?.dataList ?? []);
      const obj = {
        ...config.tianrunObj.assetByThirdclass,
        [deviceType]: res?.dataList ?? [],
      };
      config.setTianrunObj({ assetByThirdclass: obj });
    } else {
      setSelectData([]);
    }
  };
  const getGlobalData = () => {
    setSelectData(config.tianrunObj[response.dicUrl] || []);
  };

  const onFetchStation = async () => {
    setLoading(true);
    let dataLsit: Record<string, any>[] = [];
    const res = await getSelectOptionsApi(response.dicUrl, response.dicMethod, {
      ...response.otherParams,
    });
    setLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      dataLsit = [
        ...(response?.staticOption ?? []),
        ...(res?.[response?.disKey?.key] ?? res?.list ?? []),
      ];
      //@ts-ignore
      setSelectData(dataLsit);
    } else {
      Message.error(res?.message ?? '系统异常');
      dataLsit = response?.staticOption ?? [];
      //@ts-ignore
      setSelectData(dataLsit);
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
          // value={optionsProps?.value ? item[optionsProps.value] : item[optionsField.cValue]}
          return (
            <Option
              value={item[optionsField?.cValue ?? 'value']}
              key={item[optionsField?.cValue ?? 'value']}
              label={item[optionsField?.cLabel ?? 'label']}
            >
              {item[optionsField?.cLabel ?? 'label']}
            </Option>
          );
        })}
      </Select>
    </div>
  );
};

// form 表单包裹组件
const TRSelect = (props: TRSelectType) => {
  return (
    <BaseComponent {...props}>
      <SelectComp {...props} />
    </BaseComponent>
  );
};
export default TRSelect;
