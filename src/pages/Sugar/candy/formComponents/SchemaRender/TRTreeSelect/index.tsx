import React, { useState, useEffect } from 'react';
import { TreeSelect } from 'antd';
import Message from '#/components/Message';
import type { Iprops } from '../../helper';
import { getSelectOptionsApi } from '@/services/sugar';
import BaseComponent from '../BaseComponent';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import type { valueType } from 'antd/lib/statistic/utils';
import type { SizeType } from 'antd/lib/config-provider/SizeContext';
import { config } from '@/pages/Sugar/helper';
import styles from '../../index.less';
import emitter from '#/utils/events.js';

interface TRTreeSelectType extends Iprops {
  options?: optionsType[];
  response?: responseType;
  value?: any;
  onChange?: Function;
  size?: SizeType;
  placeholder?: string;
  id: string;
  allowClear?: boolean;
  field?: Record<string, any>;
  optionsField?: Record<string, any>;
  modalId?: string;
}
interface optionsType {
  value: string;
  label: string;
  selectable?: boolean;
  children?: optionsType[];
}
interface responseType {
  dicUrl: string;
  dicMethod: 'POST' | 'GET';
  otherParams: Object;
  disKey?: Record<string, any>;
  getGlobal: boolean;
}
export const TreeSelectComp: React.FC<TRTreeSelectType> = (props) => {
  const {
    options = [],
    optionsField = { cTitle: 'title', cValue: 'value' },
    response = { dicUrl: '', dicMethod: 'GET', otherParams: {}, disKey: {}, getGlobal: false },
    otherAttribute = {},
    value,
    onChange,
    placeholder,
    label = '',
    allowClear,
  } = props;
  const [treeData, setTreeData] = useState<optionsType[]>([]);
  const [isDisabled, setIsDisabled] = useState<boolean>(otherAttribute.isDisabled ?? true);
  const isView = props.formContext === 'preview' || props.disabled;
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
        setTreeData(parseTreeJson(options));
      }
    }
  };

  const parseTreeJson = (treeNodes: optionsType[]) => {
    return treeNodes.map((item) => {
      if ((item?.children?.length as number) > 0) {
        item.selectable = otherAttribute?.selectable ?? false;
        item.children = parseTreeJson(item?.children || []);
      }
      return item;
    });
  };
  const getGlobalData = () => {
    setTreeData(parseTreeJson(config.tianrunObj[response.dicUrl] || []));
  };
  const onFetchStation = async () => {
    const res = await getSelectOptionsApi(response.dicUrl, response.dicMethod, {
      ...response.otherParams,
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      const list = (res?.[response?.disKey?.key] ?? res?.list ?? []).reduce((pre, acc) => {
        return [
          ...pre,
          {
            ...acc,
            value: acc[optionsField?.cValue ?? 'value'],
            title: acc[optionsField?.cLabel ?? 'title'],
          },
        ];
      }, []);
      setTreeData(parseTreeJson(list));
    } else {
      Message.error(res?.message ?? '系统异常');
      setTreeData([]);
    }
  };

  const _handleChange = (value: valueType) => {
    onChange?.(value);
  };

  useEffect(() => {
    emitter.addListener('linkage_checked', linkageCallback);
    return () => {
      emitter.removeListener('linkage_checked', linkageCallback);
    };
  }, []);

  const linkageCallback = (emitId, value) => {
    if (props?.otherAttribute?.emitId === emitId && props?.otherAttribute?.linkageChecked) {
      setIsDisabled(value);
    }
  };
  const filterTreeNode = (inputValue, treeNode) => {
    if (treeNode.title?.toLowerCase()?.indexOf?.(inputValue?.toLowerCase() ?? '') >= 0) return true;
    return false;
  };
  return (
    <div className={isView ? styles.dis_select : null}>
      <TreeSelect
        {..._.omit(otherAttribute, ['rules', 'selectable'])}
        size={'small'}
        disabled={isView ? isView : !isDisabled}
        style={{ width: '100%' }}
        value={value}
        dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
        treeData={treeData}
        placeholder={placeholder || `请选择${label}`}
        treeDefaultExpandAll
        onChange={_handleChange}
        allowClear={allowClear ?? true}
        filterTreeNode={filterTreeNode}
      />
    </div>
  );
};

// form 表单包裹组件
const TRTreeSelect = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <TreeSelectComp {...props} />
    </BaseComponent>
  );
};
export default TRTreeSelect;
