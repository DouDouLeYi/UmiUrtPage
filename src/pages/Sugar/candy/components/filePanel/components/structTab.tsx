import type { PropsWithChildren } from 'react';
import React from 'react';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import { Input, Tree } from 'antd';
import type { Pen } from '@topology/core';
import { LockState } from '@topology/core';
import styles from '../index.less';
import CaretRightOutlined from '@ant-design/icons/CaretRightOutlined';
import UnlockOutlined from '@ant-design/icons/UnlockOutlined';
import LockOutlined from '@ant-design/icons/LockOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EyeInvisibleOutlined from '@ant-design/icons/EyeInvisibleOutlined';
import type { DataNode } from 'rc-tree/lib/interface';
import message from '#/components/Message';

interface StructProps extends PanelProps {
  isGlobal?: boolean;
}
function StructTab(props: PropsWithChildren<StructProps>) {
  const [treeList, setTreeList] = React.useState<any[]>([]);
  const topology = props.config.getTopology();
  React.useEffect(() => {
    const pens = props.isGlobal ? topology?.data().pens || [] : topology?.store.active || [];
    setTreeList(
      pens?.map((n: Pen) => {
        return {
          title: n.text || n.name,
          switcherIcon: null,
          key: n.id,
          nid: n.id,
        };
      }),
    );
  }, [(topology?.data().pens || []).length, (topology?.store.active || []).length]);

  const onCellIconClick = (nid: string, type: 'visible' | 'locked') => {
    const obj: { locked?: string | number; visible?: boolean | undefined } = {};
    if (type === 'locked') {
      obj.locked =
        topology?.store.pens[nid].locked === LockState.DisableMove
          ? LockState.None
          : LockState.DisableMove;
    }
    if (type === 'visible') {
      obj.visible = !(topology?.store.pens[nid].visible ?? true);
    }
    topology?.setValue({ id: nid, ...obj });
  };
  const titleNodeRender = (node: DataNode) => {
    // @ts-ignore
    const nid = node.nid;
    const isLock = topology?.store.pens[nid]?.locked ?? 0;
    const isVisible = topology?.store.pens[nid]?.visible ?? true;
    return (
      <div
        className={styles.tree_cell}
        onClick={() => {
          if (topology?.store.pens[nid]) {
            topology?.active([topology?.store.pens[nid]]);
            topology?.render(Infinity);
          }
        }}
      >
        <CaretRightOutlined
          style={{
            transform: 'rotate(0deg)',
            fontSize: '12px',
            marginRight: '5px',
          }}
        />
        <div className={styles.tree_cell_title}>{node.title}</div>
        {isLock ? (
          <LockOutlined
            className={styles.tree_cell_icon}
            title={'禁止编辑'}
            onClick={() => {
              onCellIconClick(nid, 'locked');
            }}
          />
        ) : (
          <UnlockOutlined
            className={styles.tree_cell_icon}
            title={'可编辑'}
            onClick={() => {
              onCellIconClick(nid, 'locked');
            }}
          />
        )}
        {isVisible ? (
          <EyeOutlined
            className={styles.tree_cell_icon}
            title={'显示'}
            onClick={() => {
              onCellIconClick(nid, 'visible');
            }}
          />
        ) : (
          <EyeInvisibleOutlined
            className={styles.tree_cell_icon}
            title={'隐藏'}
            onClick={() => {
              onCellIconClick(nid, 'visible');
            }}
          />
        )}
      </div>
    );
  };
  return (
    <div className={styles.struct}>
      {(topology?.store?.active || []).length === 0 ? (
        <div className={styles.cell}>
          <label>{`组件ID：`}</label>
          <Input
            onPressEnter={(e) => {
              const pen = topology?.findOne(e?.target?.value ?? '');
              if (pen) {
                topology?.active([pen]);
              } else {
                message.info('未找到相关组件');
              }
            }}
            style={{ width: '120px' }}
            placeholder={'按回车键搜索'}
            size={'small'}
          />
        </div>
      ) : null}
      <Tree treeData={treeList} titleRender={titleNodeRender} />
    </div>
  );
}
export default StructTab;
