import React, { PropsWithChildren, useState } from 'react';
import type { OPERATION_TYPE } from '@/pages/Sugar/helper';
import styles from '@/pages/Sugar/candy/components/index.less';
import { useStaticState, useTRState } from '#/utils/trHooks';
import { imageUrlPrefix } from '@/utils/utils';
import { delFolderByIds, getFolderList, delMemberByIds, memberList } from '@/services/sugar.js';

interface CategoryItemProps {
  title: string;
  value: string;
  children: CategoryItemProps[];
}

interface PrimitivesOrUnitBasisBoardProps {
  code: OPERATION_TYPE.PRIMITIVES | OPERATION_TYPE.UNIT;
  categoryList: CategoryItemProps[];
}
function PrimitivesOrUnitBasisBoard(props: PrimitivesOrUnitBasisBoardProps) {
  const { code } = props;

  const [state, setState] = useTRState({
    dataList: [],
    memberObj: {},
  });
  React.useEffect(() => {
    onFetchData();
  }, []);
  const onFetchData = async () => {
    const res = await getFolderList({ folderType: 'PRIMITIVES' });
  };
  return <div className={styles.ly_left_render} />;
}

export default React.memo(PrimitivesOrUnitBasisBoard);
