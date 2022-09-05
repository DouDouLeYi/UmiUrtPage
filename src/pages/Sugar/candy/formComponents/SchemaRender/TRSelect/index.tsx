import React, { useState, useEffect } from 'react';
import { Select } from 'antd';
import Message from '#/components/Message';
import type { Iprops } from '../../helper';
import {
  getSelectOptionsApi,
  getAssetByThirdclass,
  queryListAssetPercentageByDeptNum,
} from '@/services/sugar';
import BaseComponent from '../BaseComponent';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import type { SizeType } from 'antd/lib/config-provider/SizeContext';
import { config } from '@/pages/Sugar/helper';
import styles from '../../index.less';
import { history } from 'umi';
import emitter from '#/utils/events.js';

const Option = Select.Option;

interface TRSelectType extends Iprops {
  options?: Record<string, any>[];
  response?: responseType;
  optionsField?: { cValue: string; cLabel: string };
  value?: any;
  onChange?: Function;
  size?: SizeType;
  placeholder?: string;
  id: string;
  callbackResetFields: Function;
  field: Record<string, any>;
  modalId: string;
}
interface responseType {
  dicUrl: string;
  dicMethod: 'POST' | 'GET';
  otherParams: Record<string, any>;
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
    field,
    modalId,
  } = props;
  const [selectData, setSelectData] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const isView = props.formContext === 'preview';
  useEffect(() => {
    emitter.addListener('linkage-select-option', _onLinkageOption);
    getSelectData();
    return () => {
      emitter.removeListener('linkage-select-option', _onLinkageOption);
    };
  }, []);
  useEffect(() => {
    if (!(modalId && field)) {
      onLinkageSelect();
    }
  }, [props]);
  const _onLinkageOption = (emitId: string, option, propsField, isReset = true) => {
    if (emitId !== otherAttribute?.linkageSelect?.emitId) return;
    switch (otherAttribute?.linkageSelect?.type) {
      case 'passive':
        if (field && propsField && field?.key === propsField?.key) {
          isReset &&
            props.form.setFields([
              {
                name: [modalId, field.key, props.id],
                value: undefined,
              },
            ]);
          // @ts-ignore
          setSelectData(option?.labels ?? []);
        }
        if (!field && !propsField) {
          isReset && props.form.setFieldsValue({ [props.id]: undefined });
          // @ts-ignore
          !_.isEmpty(option?.labels) && setSelectData(_.cloneDeep(option?.labels ?? []));
        }
        break;
      default:
        break;
    }
  };
  const getSelectData = () => {
    if (response?.getGlobal) {
      switch (response.getGlobal) {
        case 'getAssetByThirdclass':
          _onGetAssetByThirdclass();
          break;
        case 'getAssetPercentageByDeptNum':
          _onGetAssetPercentageByDeptNum();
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
        setSelectData([...options, ...(response?.staticOption ?? [])]);
      }
    }
  };
  const _onSelectOption = () => {
    const option = selectData.find((item) => {
      return item[optionsField?.cValue ?? 'value'] === value;
    });
    switch (otherAttribute?.linkageSelect?.type) {
      case 'driving':
        !_.isEmpty(option) &&
          emitter.emit(
            'linkage-select-option',
            otherAttribute?.linkageSelect?.emitId ?? '',
            option,
            field,
            false,
          );
        break;
      default:
        break;
    }
  };
  const _onGetAssetByThirdclass = async () => {
    const deviceType = props?.otherAttribute?.deviceType ?? '';
    if (_.isEmpty(deviceType)) {
      return;
    }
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
  const _onGetAssetPercentageByDeptNum = async () => {
    const deviceType = props?.otherAttribute?.deviceType ?? '';
    if (_.isEmpty(deviceType)) {
      return;
    }
    // const params = {
    //   currentPage: 1,
    //   deptNum: [config.globalStaticData.deptNum],
    //   keyWord: '',
    //   thirdclass: [deviceType],
    //   size: 9999,
    // };
    // setLoading(true);
    // const res: any = await queryListAssetPercentageByDeptNum(params);
    // setLoading(false);
    // if (res?.statusCode === HttpCode.SUCCESS) {
    //   setSelectData(res?.data ?? []);
    // } else {
    setSelectData([]);
    // }
  };
  const getGlobalData = () => {
    setSelectData(config.tianrunObj[response.dicUrl] || []);
  };

  useEffect(() => {
    !_.isEmpty(selectData) && _onSelectOption();
  }, [selectData]);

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
      // Message.error(res?.message ?? '系统异常');
      dataLsit = [...(response?.staticOption ?? [])];
      //@ts-ignore
      setSelectData(dataLsit);
    }
  };

  const _handleChange = (value, option) => {
    onChange?.(value);
    if (otherAttribute?.disDesc?.isArray) {
      if (field && modalId) {
        props.form.setFields(
          otherAttribute?.disDesc?.disDescArray.reduce((pre, acc) => {
            return [
              ...pre,
              {
                name: [modalId, field.key, acc.id],
                value: option?.[acc.label] ?? '',
              },
            ];
          }, []),
        );
      } else {
        props.form.setFieldsValue(
          otherAttribute?.disDesc?.disDescArray.reduce((pre, acc) => {
            return {
              ...pre,
              [acc.id]: option?.[acc.label] ?? '',
            };
          }, {}),
        );
      }
    } else if (otherAttribute?.disDesc?.id) {
      if (field && modalId) {
        props.form.setFields([
          {
            name: [modalId, field.key, otherAttribute?.disDesc?.id],
            value: option?.[otherAttribute?.disDesc?.label ?? 'laebl'] ?? '',
          },
        ]);
      } else {
        props.form.setFieldsValue({
          [otherAttribute.disDesc.id]: option?.[otherAttribute?.disDesc?.label ?? 'label'] ?? '',
        });
      }
    }
    switch (otherAttribute?.linkageSelect?.type) {
      case 'driving':
        emitter.emit(
          'linkage-select-option',
          otherAttribute?.linkageSelect?.emitId ?? '',
          option,
          field,
        );
        break;
      default:
        break;
    }
    onLinkageSelect(value);
  };

  const onLinkageSelect = (value = props.form.getFieldValue(props.id)) => {
    switch (otherAttribute?.linkageSelect?.type) {
      case 'driving':
        if (modalId && field) {
          emitter.emit('isTableRequired', modalId);
        } else {
          emitter.emit('isRequired', otherAttribute?.linkageSelect?.emitId ?? '', !!value);
        }
        break;
      default:
        break;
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
  if (isView && otherAttribute?.isEmptyText && !value) {
    return otherAttribute?.isEmptyText ?? '-';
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
              {...item}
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
