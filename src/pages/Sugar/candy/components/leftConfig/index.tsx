/*
 * @Author leecmm
 * @Date 2022-02-21 12:52:05
 * @FilePath /Users/yangli/topology-react/src/sugar/components/index.tsx
 */
import React from 'react';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { useStaticState, useTRState } from '#/utils/trHooks';
import styles from '@/pages/Sugar/candy/components/index.less';
import { listCategories } from '@/services/sugar.js';
import { Tabs } from 'antd';
import BasisBoard from './BasisBoard';
import PrimitivesOrUnitBasisBoard from './PrimitivesOrUnitBasisBoard';
import { HttpCode } from '#/utils/contacts';
import Message from '#/components/Message';
import type { UserConfig } from '@/pages/Sugar/config';

interface ILeftConfigProps {
  operationType: OPERATION_TYPE;
  config: UserConfig;
}

function Index(props: ILeftConfigProps) {
  const { operationType } = props;
  const staticData = useStaticState({
    operationTabs: {
      [OPERATION_TYPE.PRIMITIVES]: [
        { code: 'basis', label: '系统组件' },
        { code: OPERATION_TYPE.PRIMITIVES, label: '我的图元', isEdit: true },
      ],
      [OPERATION_TYPE.UNIT]: [
        { code: OPERATION_TYPE.PRIMITIVES, label: '我的图元', hasBasis: true },
        { code: OPERATION_TYPE.UNIT, label: '我的单元', isEdit: true },
      ],
      [OPERATION_TYPE.DIAGRAM]: [
        { code: 'basis', label: '系统组件' },
        { code: OPERATION_TYPE.UNIT, label: '我的单元' },
      ],
    },
  });
  const [state, setState] = useTRState({
    categoryList: [],
  });
  React.useEffect(() => {
    onFetchData();
  }, []);
  const onFetchData = async () => {
    const res = await listCategories({ tableId: 18 });
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({ categoryList: res?.treeList ?? [] });
      props.config.setTianrunObj({ assetList: res?.treeList ?? [], isDraw: true });
    } else {
      Message.error(res?.message || '获取数据失败');
    }
  };
  const arrayTabs = staticData.operationTabs[operationType] ?? [];
  if (arrayTabs.length == 0) return null;
  const paneRender = (n: {
    code: OPERATION_TYPE.PRIMITIVES | OPERATION_TYPE.UNIT | 'basis';
    isEdit?: boolean;
    hasBasis?: boolean;
  }) => {
    if (n.code === 'basis') {
      return <BasisBoard operationType={operationType} />;
    }
    return (
      <PrimitivesOrUnitBasisBoard
        code={n.code}
        hasBasis={n.hasBasis ?? false}
        config={props.config}
        categoryList={state.categoryList}
        isEdit={n.isEdit ?? false}
      />
    );
  };
  return (
    <Tabs className={styles.baseTabs} defaultActiveKey={OPERATION_TYPE.PRIMITIVES}>
      {arrayTabs.map((n) => {
        return (
          <Tabs.TabPane tab={n.label} key={n.code}>
            {paneRender(n)}
          </Tabs.TabPane>
        );
      })}
    </Tabs>
  );
}

export default Index;
