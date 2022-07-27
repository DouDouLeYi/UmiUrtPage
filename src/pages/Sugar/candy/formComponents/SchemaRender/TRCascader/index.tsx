import React, { useState, useEffect } from 'react';
import { Cascader, Row } from 'antd';
import Message from '#/components/Message';
import type { Iprops } from '../../helper';
import { getSelectOptionsApi } from '@/services/sugar';
import BaseComponent from '../BaseComponent';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import type { SizeType } from 'antd/lib/config-provider/SizeContext';
import styles from '../../index.less';
import { LoadingOutlined } from '#/utils/antdIcons';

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
  isPopupContainer?: boolean;
}
interface responseType {
  dicUrl: string;
  dicMethod: 'POST' | 'GET';
  otherParams: Record<string, any>;
  disKey?: Record<string, any>;
  getGlobal: boolean | string;
  echoResetFields: Record<string, any>;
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
    },
    optionsField = { cValue: 'value', cLabel: 'label', children: 'children' },
    otherAttribute = {},
    value,
    onChange,
    placeholder,
    label = '',
    isPopupContainer = true,
  } = props;
  const [dataList, setDataList] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const isView = props.formContext === 'preview';

  useEffect(() => {
    initData();
  }, []);
  const initData = async (parent = '') => {
    // setLoading(true);
    const dataList = await getCascaderData(parent);
    // setLoading(false);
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

  const _handleChange = (value) => {
    onChange?.(value);
  };

  // const _onHandleFetchData = async () => {
  //   const dataList = await getCascaderData();
  //   setDataList(dataList);
  // };

  const loadData = async (selectedOptions) => {
    const targetOption = selectedOptions[selectedOptions.length - 1];
    targetOption.loading = true;
    const children = await getCascaderData(targetOption.value);
    targetOption.loading = false;
    targetOption.children = children;
    setDataList([...dataList]);
  };

  // if (loading) {
  //   return (
  //     <Row justify="center" style={{ padding: 20 }}>
  //       <LoadingOutlined />
  //       加载中...
  //     </Row>
  //   );
  // }

  return (
    <div className={isView ? styles.dis_cascade : null}>
      {/* @ts-ignore */}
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
        loadData={loadData}
        onChange={_handleChange}
        changeOnSelect
        // getPopupContainer={isPopupContainer ? (triggerNode) => triggerNode.parentNode : false}
        {..._.omit(otherAttribute, ['rules'])}
      />
    </div>
  );
};

// form 表单包裹组件
const TRCascader = (props: TRCascaderType) => {
  return (
    <BaseComponent {...props}>
      <CascaderComp {...props} />
    </BaseComponent>
  );
};
export default TRCascader;
