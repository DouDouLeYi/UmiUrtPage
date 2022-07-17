import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Tree, Input, Button, Spin } from 'antd';
import cls from 'classnames';
import { useTRState } from '#/utils/trHooks';
import Tabs from '../../components/Tabs';
import { useSize } from 'ahooks';
import { cloneDeep, merge } from 'lodash';
import { cacheData } from '../TreePicker/helper';
import styles from './index.less';
const { Search } = Input;

const TreeFilter = forwardRef((props = {}, ref) => {
  const {
    setFilterObj,
    filterObj,
    treeItemKey,
    deviceName,
    sourceTag,
    className,
    tabs,
    showOkBtn,
    onTreeFilterOk,
    treeDataObj,
    treeData,
    errorMessage = '',
  } = props;
  let searchTreeTime = null;
  const [state, setState] = useTRState({
    loading: false,
    treeDataObj,
    treeData: cacheData[treeItemKey] || treeData || [],
    errorMessage,
    checkedKeysValue: /* filterObj?.[sourceTag]?.[treeItemKey]?.checkedKeysValue ||  */ [],
    currentTab: tabs?.[0],
    expandedKeys: [],
    autoExpandParent: true,
  });
  const innerTree = useRef(null);
  const size = useSize(innerTree.current);

  const setLoading = (bool) => {
    setState({
      loading: bool,
    });
  };

  useImperativeHandle(ref, () => {
    return {
      setLoading,
    };
  });
  const onOk = () => {
    onTreeFilterOk?.(state.checkedKeysValue);
  };

  const onChange = (itemTab) => {
    setState({
      currentTab: itemTab,
    });
    // onFetch({ currentTab: itemTab });
  };

  const searchOnChange = (e) => {
    if (searchTreeTime) {
      clearTimeout(searchTreeTime);
      searchTreeTime = null;
    }
    searchTreeTime = setTimeout(() => {
      let expandedKeys = [];
      if (e?.target?.value) {
        Object.values(state.treeDataObj || {})?.forEach((t) => {
          if (t?.title?.indexOf(e?.target?.value) > -1) {
            expandedKeys.push(state.treeDataObj[t?.parentId]?.key);
          }
        });
      }
      setState({
        expandedKeys,
        autoExpandParent: true,
      });
    }, 500);
  };

  const onExpand = (newExpandedKeys) => {
    setState({
      expandedKeys: newExpandedKeys,
      autoExpandParent: false,
    });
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
    setState({
      expandedKeys: [].concat(state.expandedKeys, checkedKeysValue),
    });
  };

  useEffect(() => {
    if (state.treeData?.length) {
      return;
    }
    return () => {
      clearTimeout(searchTreeTime);
      searchTreeTime = null;
    };
  }, []);

  useEffect(() => {
    // console.log(filterObj)
    setState({
      checkedKeysValue: filterObj?.[sourceTag]?.[treeItemKey]?.checkedKeysValue || [],
    });
  }, [JSON.stringify(filterObj)]);

  return (
    <div className={cls(className, styles.treeFilter)}>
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
          <React.Fragment>
            <Search
              style={{
                marginBottom: 8,
              }}
              placeholder="请输入关键字"
              onChange={searchOnChange}
            />
            <Tree
              checkable
              blockNode
              selectable={false}
              height={size?.height || 295}
              treeData={state.treeData}
              expandedKeys={state.expandedKeys}
              autoExpandParent={state.autoExpandParent}
              checkedKeys={state.checkedKeysValue}
              onCheck={onCheck}
              onExpand={onExpand}
              // titleRender={nodeData => <Typography.Text
              //   // style={{ width: isTreeFilterOk ? 100 : 290 }}
              //   ellipsis={{ tooltip: nodeData.title }}
              // >
              //   {nodeData.title}
              // </Typography.Text>}
            />
          </React.Fragment>
        )}
      </div>
      <div className={styles.footer}>
        <div className={styles.text}>
          已选{state.checkedKeysValue?.length}/共
          {Object.values(state.treeDataObj)?.filter((t) => t?.assetnum)?.length}
        </div>
        {showOkBtn && (
          <Button ghost type="primary" onClick={onOk}>
            确定
          </Button>
        )}
      </div>
    </div>
  );
});
export default TreeFilter;
