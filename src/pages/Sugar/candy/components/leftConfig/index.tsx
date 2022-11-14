/*
 * @Author leecmm
 * @Date 2022-02-21 12:52:05
 * @FilePath: /src/pages/Sugar/candy/components/leftConfig/index.tsx
 */
import React from 'react';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { useStaticState, useTRState } from '#/utils/trHooks';
import styles from '@/pages/Sugar/candy/components/index.less';
import {
  listCategories,
  listTagType,
  getDeviceInfoByStationDeptNums,
  listDataInfoLine,
} from '@/services/sugar';
import { Tabs, Spin } from 'antd';
import BasisBoard from './BasisBoard';
import PrimitivesOrUnitBasisBoard from './PrimitivesOrUnitBasisBoard';
import { HttpCode } from '#/utils/contacts';
import type { UserConfig } from '@/pages/Sugar/config';

interface IState {
  deptNum?: string | undefined;
  action?: string | undefined;
  id?: number | undefined;
  description?: string | undefined;
  isLoading?: boolean | undefined;
}
interface ILeftConfigProps {
  operationType: OPERATION_TYPE;
  config: UserConfig;
  state: IState | null | undefined;
  dragEventMethod: Function;
}

function Index(props: ILeftConfigProps) {
  const { operationType, dragEventMethod } = props;
  const [activeKey, setActiveKey] = React.useState<string>(OPERATION_TYPE.PRIMITIVES);
  const [formTab, setFormTab] = React.useState<string>(OPERATION_TYPE.PRIMITIVES);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const staticData = useStaticState({
    operationTabs: {
      [OPERATION_TYPE.PRIMITIVES]: [
        { code: 'basis', label: '系统组件', isForm: true },
        { code: OPERATION_TYPE.PRIMITIVES, label: '我的图元', isEdit: true, frontPage: true },
      ],
      [OPERATION_TYPE.UNIT]: [
        {
          code: OPERATION_TYPE.PRIMITIVES,
          label: '我的图元',
          hasBasis: true,
          isForm: true,
        },
        { code: OPERATION_TYPE.UNIT, label: '我的单元', isEdit: true, frontPage: true },
      ],
      [OPERATION_TYPE.DIAGRAM]: [
        { code: OPERATION_TYPE.UNIT, label: '我的单元', isForm: true, frontPage: true },
        {
          code: OPERATION_TYPE.PRIMITIVES,
          label: '我的图元',
          hasBasis: false,
        },
        { code: 'basis', label: '系统组件' },
      ],
      [OPERATION_TYPE.CONTROL]: [
        { code: 'basis', label: '系统组件', isForm: true, frontPage: true },
      ],
    },
  });
  const [state, setState] = useTRState({
    categoryList: [],
    fore: true,
  });
  React.useEffect(() => {
    onFetchData();
  }, []);
  const onFetchData = async () => {
    if ([OPERATION_TYPE.PRIMITIVES, OPERATION_TYPE.UNIT].includes(operationType)) {
      const [res] = await Promise.all([listCategories({ tableId: 18 })]);
      if (res?.statusCode === HttpCode.SUCCESS) {
        setState({ categoryList: res?.treeList ?? [] });
      }
      props.config.setTianrunObj({
        assetList: res?.treeList ?? [],
        isDraw: true,
      });
    } else if ([OPERATION_TYPE.DIAGRAM].includes(operationType)) {
      const [res, res1, res2, res3] = await Promise.all([
        listCategories({ tableId: 18 }),
        listTagType(),
        getDeviceInfoByStationDeptNums({ deptNums: [props?.state?.deptNum || ''] }),
        listDataInfoLine({ deptNum: props?.state?.deptNum || '' }),
      ]);
      props.config.setTianrunObj({
        assetList: res?.treeList ?? [],
        tagName: res1?.data ?? [],
        deviceId: res2?.data ?? [],
        listDataInfoLine: res3?.data ?? [], // 设备点位信息
        isDraw: true,
      });
    }
    // else if ([OPERATION_TYPE.CONTROL].includes(operationType)) {
    //   const [res1] = await Promise.all([
    //     listDataInfoLine({ deptNum: props?.state?.deptNum || '' }),
    //   ]);
    //   props.config.setTianrunObj({
    //     listDataInfoLine: res1?.data ?? [], // 设备点位信息
    //     isDraw: true,
    //   });
    // }
    setIsLoading(false);
  };
  const arrayTabs = staticData.operationTabs[operationType] ?? [];
  if (arrayTabs.length == 0) return null;
  React.useEffect(() => {
    arrayTabs.forEach((tab) => tab.frontPage && setActiveKey(tab.code));
    setFormTab(arrayTabs.find((tab) => tab.isForm)?.code ?? arrayTabs[0].code);
  }, [arrayTabs]);
  if (isLoading) return <Spin style={{ width: '250px', marginTop: '100px' }} />;
  const paneRender = (n: {
    code: OPERATION_TYPE.PRIMITIVES | OPERATION_TYPE.UNIT | 'basis';
    isEdit?: boolean;
    hasBasis?: boolean;
  }) => {
    if (n.code === 'basis') {
      return (
        <BasisBoard
          operationType={operationType}
          config={props.config}
          dragEventMethod={dragEventMethod}
        />
      );
    }
    return (
      <PrimitivesOrUnitBasisBoard
        code={n.code}
        hasBasis={n.hasBasis ?? false}
        config={props.config}
        categoryList={state.categoryList}
        isEdit={n.isEdit ?? false}
        operationType={operationType}
        onChangeActiveKey={onChangeActiveKey}
      />
    );
  };
  const onChangeActiveKey = (key = formTab) => {
    setActiveKey(key);
  };
  return (
    <Tabs className={styles.baseTabs} activeKey={activeKey} onChange={onChangeActiveKey}>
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
