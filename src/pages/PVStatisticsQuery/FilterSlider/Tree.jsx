import React, { useEffect } from 'react';
import { Spin, Tree, Input } from 'antd';
import { getTreeData } from '@/services/pVStatisticsQuery';
import { useTRState } from '#/utils/trHooks';
import { HttpCode } from '#/utils/contacts';
import { useSize } from 'ahooks';
import { useRef } from 'react';
import { SearchOutlined } from '#/utils/antdIcons';

export default function ({ menuCode }) {
  const [state, setState] = useTRState({
    loading: false,
    loaded: false,
    treeData: [],
    errorMessage: '',
  });
  const treeContainer = useRef(null);
  const size = useSize(treeContainer.current);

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

  const onSearch = (value) => {};

  useEffect(() => {
    onFetch();
  }, []);

  return (
    <div ref={treeContainer}>
      <Spin spinning={state.loading}>
        <Tree
          // checkable
          // onExpand={onExpand}
          // expandedKeys={expandedKeys}
          // autoExpandParent={autoExpandParent}
          // onCheck={onCheck}
          // checkedKeys={checkedKeys}
          // onSelect={onSelect}
          // selectedKeys={selectedKeys}
          style={{ marginLeft: -10 }}
          blockNode
          selectable={false}
          height={size?.height}
          treeData={state.treeData}
          titleRender={(nodeData) => {
            if (nodeData.children?.length) return nodeData.title;
            return (
              <div key={nodeData.key} style={{ marginLeft: -45 }}>
                <Input
                  placeholder="请输入关键字"
                  onSearch={onSearch}
                  style={{ width: 200, borderRadius: 5 }}
                  suffix={<SearchOutlined />}
                />
              </div>
            );
          }}
        />
      </Spin>
    </div>
  );
}
