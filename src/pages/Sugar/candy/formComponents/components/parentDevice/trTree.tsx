/*
 * @Description: 父级设备 - 树形控件
 * @Autor: zhangzhihao
 * @Date: 2022-07-28 15:10:23
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-07-29 09:35:17
 */

import type { PropsWithChildren } from 'react';
import { useState, useEffect } from 'react';
import { Spin, Tree, Empty } from 'antd';
import styles from './index.less';
import message from '#/components/Message';
import _ from 'lodash';
import type { DataNode } from 'antd/es/tree';
import { assetStructure } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts';

interface ModalRenderProps {
  assetnum: string;
  udbelong: string;
  _onTreeChange: (value: any) => void;
}

const TrTree = (props: PropsWithChildren<ModalRenderProps>) => {
  const [loading, setLoading] = useState(false);
  const [treeData, setTreeData] = useState<DataNode[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  useEffect(() => {
    initData();
  }, []);

  const initData = async () => {
    setLoading(true);
    const treeList = await _onAssetStructure();
    setLoading(false);
    // setIsLoadData(true);
    setTreeData(treeList);
  };
  const _onAssetStructure = async (parent: any = {}) => {
    const { level = 0 } = parent;
    const param = {
      assetnum: props.assetnum,
      currentPage: 1,
      deptNum: '',
      formId: 40,
      pageType: 1,
      selectType: 'edit',
      size: 10,
      tableId: '15',
      udbelong: props.udbelong,
      ...parent,
    };

    const res = await assetStructure(param);
    const treeList = (res?.treeList ?? []).map((item) => {
      return {
        ...item,
        key: item.value,
        isLeaf: item.childType > 0 ? false : true,
        level: level ? level + 1 : 0,
      };
    });
    if (!_.isEmpty(treeList)) {
      const info = treeList?.[0] ?? {};
      setSelectedKeys([(info?.key ?? '') as string]);
      props?._onTreeChange({ udbelong: info.udbelong, location: info.value });
    }
    return treeList;
  };

  const onSelect = (selectedKeys, info) => {
    if (!_.isEmpty(selectedKeys)) {
      setSelectedKeys(selectedKeys);
    }
    props?._onTreeChange({ udbelong: info.node.udbelong, location: info.node.value });
  };

  const onLoadData = async (treeNode) => {
    return new Promise<void>(async (resolve) => {
      if (treeNode.props.children) {
        return resolve();
      }
      const parent = treeNode.value;
      // const hasData = treeNode.childType;
      const key = treeNode.key;
      setLoading(true);
      const treeList = await _onAssetStructure({ parent, level: treeNode.level });
      setTimeout(async () => {
        setTreeData((origin) => updateTreeData(origin, key, [...(treeList ?? [])]));
        setLoading(false);
        return resolve();
      }, 1000);
    });
  };

  return (
    <Spin spinning={loading}>
      <div className={styles.treeBox}>
        {_.isEmpty(treeData) ? (
          <Empty />
        ) : (
          <Tree
            // defaultExpandAll
            checkable={false}
            blockNode={true}
            selectedKeys={selectedKeys}
            onSelect={onSelect}
            loadData={onLoadData}
            treeData={treeData}
          />
        )}
      </div>
    </Spin>
  );
};

export default TrTree;

const updateTreeData = (list, key, children) =>
  list.map((node) => {
    if (node.key === key) {
      return { ...node, children };
    }
    if (node.children) {
      return { ...node, children: updateTreeData(node.children, key, children) };
    }
    return node;
  });
