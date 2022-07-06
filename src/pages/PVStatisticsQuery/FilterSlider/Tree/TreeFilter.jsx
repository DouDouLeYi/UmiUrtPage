import React from 'react';
import { SearchOutlined } from '#/utils/antdIcons';
import { Tree, Input, Button, Spin } from 'antd';
import cls from 'classnames';
import { useTRState } from '#/utils/trHooks';
import { getTreeData } from '@/services/pVStatisticsQuery';
import { useEffect } from 'react';
import { HttpCode } from '#/utils/contacts';
import Tabs from '../../components/Tabs';
import styles from './index.less';
import { useSize } from 'ahooks';
import { useRef } from 'react';

export default function TreeFilter({ className, tabs, showOkBtn, onTreeFilterOk, menuCode }) {
  const [state, setState] = useTRState({
    loading: false,
    treeData: [],
    errorMessage: '',
    expandedKeys: [],
    currentTab: tabs?.[0],
  });
  const innerTree = useRef(null);
  const size = useSize(innerTree.current);

  const onSearch = (value) => {};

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
  };

  useEffect(() => {
    onFetch();
  }, []);

  return (
    <div className={cls(className, styles.treeFilter)}>
      <Input
        placeholder="请输入关键字"
        onSearch={onSearch}
        className={styles.search}
        suffix={<SearchOutlined />}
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
          <Tree blockNode checkable height={size?.height} treeData={state.treeData} />
        )}
      </div>
      <div className={styles.footer}>
        <div className={styles.text}>已选2/共900</div>
        {showOkBtn && (
          <Button ghost type="primary" onClick={onOk}>
            确定
          </Button>
        )}
      </div>
    </div>
  );
}
