import React, { useState, useEffect } from 'react';
import { Cascader } from 'antd';
import Message from '#/components/Message';
import type { Iprops } from '../../helper';
import { getSelectOptionsApi } from '@/services/sugar';
import BaseComponent from '../BaseComponent';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import type { SizeType } from 'antd/lib/config-provider/SizeContext';
import styles from '../../index.less';
import { toTree } from '@/pages/Sugar/candy/formComponents/helper';
import TRLabel from '../TRLabel';

interface TRCascaderType extends Iprops {
  options?: Record<string, any>[];
  response?: responseType;
  optionsField?: { cValue: string; cLabel: string; children: string };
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
  echoResetFields: Record<string, any>;
  assignKeys: any[];
  isAsync?: boolean;
  initData?: any;
}
export const CascaderComp: React.FC<TRCascaderType> = (props) => {
  const {
    response = {
      dicUrl: '',
      dicMethod: 'GET',
      otherParams: {},
      disKey: {},
      getGlobal: false,
      echoResetFields: {},
      assignKeys: [],
      isAsync: false,
    },
    optionsField = { cValue: 'value', cLabel: 'label', children: 'children' },
    otherAttribute = {},
    value,
    onChange,
    placeholder,
    label = '',
  } = props;
  const [dataList, setDataList] = useState<Record<string, any>[]>([]);
  const isView = props.formContext === 'preview';

  useEffect(() => {
    if (response?.isAsync) {
      const dataArr = response?.initData?.values ?? [];
      const formData = response?.initData?.labels ?? [];
      const data = dataArr?.map((item, index) => {
        return {
          [optionsField.cLabel]: formData[index],
          [optionsField.cValue]: item,
          id: index + 1,
          pid: index,
        };
      });
      setDataList(toTree(data));
    } else {
      initData();
    }
  }, []);

  const initData = async (parent = '') => {
    const dataList = await getCascaderData(parent);
    setDataList(dataList);
  };

  const getCascaderData = async (parent = ''): Promise<any[]> => {
    const res = await getSelectOptionsApi(response.dicUrl, response.dicMethod, {
      ...response.otherParams,
      parent,
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      const dataLsit = getTreeData([...(res?.[response?.disKey?.key] ?? res?.treeList ?? [])]).map(
        (item) => {
          return { ...item, isLeaf: item.childType > 0 ? false : true };
        },
      );
      return dataLsit;
    } else {
      Message.error(res?.message ?? '系统异常');
      return [];
    }
  };

  const getTreeData = (data) => {
    return _.map(data, (item) => {
      if (item?.children?.length > 0) {
        getTreeData(item.children);
      } else {
        item.children = undefined;
      }
      return item;
    });
  };

  const _handleChange = (value, selectedOptions) => {
    onChange?.(value);
    if (response?.assignKeys) {
      const fieVlaues = response?.assignKeys?.reduce?.((pre, acc) => {
        return { ...pre, [acc.label]: selectedOptions.map((item) => item[acc.value]) };
      }, {});
      props.form.setFieldsValue(fieVlaues);
    }
  };

  const _onHandleFetchData = async () => {
    const dataList = await getCascaderData();
    setDataList(dataList);
  };

  const loadData = async (selectedOptions) => {
    const targetOption = selectedOptions[selectedOptions.length - 1];
    targetOption.loading = true;
    const children = await getCascaderData(targetOption.value);
    targetOption.loading = false;
    targetOption.children = children;
    setDataList([...dataList]);
  };

  return (
    <div className={isView ? styles.dis_cascade : styles.block_cascade}>
      <Cascader
        size="small"
        value={value}
        className={styles.cascadeBox}
        options={dataList}
        placeholder={placeholder || `请选择${label}`}
        fieldNames={{
          label: optionsField.cLabel ?? 'label',
          value: optionsField.cValue ?? 'value',
          children: optionsField.children ?? 'children',
        }}
        changeOnSelect
        loadData={loadData}
        onChange={_handleChange}
        // @ts-ignore
        onClick={_onHandleFetchData}
        {..._.omit(otherAttribute, ['rules'])}
      />
    </div>
  );
};

// form 表单包裹组件
const TRCascader = (props: TRCascaderType) => {
  if (props.formContext === 'preview' && props?.otherAttribute?.initValue) {
    return <TRLabel {...props} />;
  }
  return (
    <BaseComponent {...props}>
      <CascaderComp {...props} />
    </BaseComponent>
  );
};
export default TRCascader;
