import React, { useRef, useMemo, useEffect } from 'react';
import { SearchOutlined } from '#/utils/antdIcons';
import { Tree, Input, Button, Spin } from 'antd';
import cls from 'classnames';
import { useTRState } from '#/utils/trHooks';
import { getTreeData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import Tabs from '../../components/Tabs';
import { useSize } from 'ahooks';
import { cloneDeep, debounce, merge } from 'lodash';
import { cacheData } from './helper';
import styles from './index.less';

export default function TreeFilter({
  setFilterObj,
  filterObj,
  treeItemKey,
  deviceName,
  sourceTag,
  className,
  tabs,
  showOkBtn,
  onTreeFilterOk,
  menuCode,
}) {
  const [state, setState] = useTRState({
    loading: false,
    treeData: cacheData[treeItemKey] || [],
    errorMessage: '',
    checkedKeysValue: /* filterObj?.[sourceTag]?.[treeItemKey]?.checkedKeysValue ||  */ [],
    currentTab: tabs?.[0],
    searchText: '',
  });
  const innerTree = useRef(null);
  const size = useSize(innerTree.current);
  const onSearch = useMemo(
    () =>
      debounce(() => {
        onFetch({ searchText: state.searchText, currentTab: state.currentTab });
      }),
    [],
  );

  const onOk = () => {
    onTreeFilterOk?.();
  };

  const onFetch = async (params = {}) => {
    setState({
      loading: true,
    });
    const ret = await getTreeData({ menuCode, ...params });
    if (ret?.statusCode === HttpCode.SUCCESS) {
      setState({
        loading: false,
        treeData: ret.dataList,
        errorMessage: '',
      });
      if (Object.keys(params).length === 0) {
        cacheData[treeItemKey] = ret.dataList;
      }
    } else {
      setState({
        loading: false,
        errorMessage: ret?.message || '获取数据失败',
      });
    }
  };

  const onChange = (itemTab) => {
    setState({
      currentTab: itemTab,
    });
    onFetch({ currentTab: itemTab, searchText: state.searchText });
  };

  const onCheck = (checkedKeysValue, info) => {
    // setState({ checkedKeysValue });
    const newFilterObj = { [sourceTag]: {} };
    newFilterObj[sourceTag][treeItemKey] = {
      deviceName,
      checkedNodes: info.checkedNodes,
      checkedKeysValue,
    };
    if (checkedKeysValue.length === 0) {
      delete newFilterObj[sourceTag][treeItemKey];
      delete filterObj?.[sourceTag]?.[treeItemKey];
    }
    setFilterObj?.(merge(cloneDeep(filterObj), newFilterObj));
  };

  useEffect(() => {
    if (state.treeData?.length) {
      return;
    }
    onFetch();
  }, []);

  useEffect(() => {
    setState({
      checkedKeysValue: filterObj?.[sourceTag]?.[treeItemKey]?.checkedKeysValue || [],
    });
  }, [JSON.stringify(filterObj)]);

  return (
    <div className={cls(className, styles.treeFilter)}>
      <Input
        placeholder="请输入关键字"
        value={state.searchText}
        onChange={(e) => {
          setState({ searchText: e.target.value });
        }}
        className={styles.search}
        suffix={<SearchOutlined style={{ cursor: 'pointer' }} onClick={onSearch} />}
      />
      {tabs?.length && (
        <Tabs
          className={styles.tab}
          options={tabs}
          currentTab={state.currentTab}
          onChange={onChange}
        />
      )}
      <div className={styles.innerTree} ref={innerTree}>
        {state.loading ? (
          <Spin className={styles.loading} />
        ) : (
          <Tree
            checkable
            blockNode
            selectable={false}
            height={size?.height || 295}
            treeData={state.treeData}
            onCheck={onCheck}
            checkedKeys={state.checkedKeysValue}
            // titleRender={nodeData => <Typography.Text
            //   // style={{ width: isTreeFilterOk ? 100 : 290 }}
            //   ellipsis={{ tooltip: nodeData.title }}
            // >
            //   {nodeData.title}
            // </Typography.Text>}
          />
        )}
      </div>
      <div className={styles.footer}>
        <div className={styles.text}>
          已选{state.checkedKeysValue?.length}/共{state.treeData?.length}
        </div>
        {showOkBtn && (
          <Button ghost type="primary" onClick={onOk}>
            确定
          </Button>
        )}
      </div>
    </div>
  );
}
