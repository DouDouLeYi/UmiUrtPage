import React, { useEffect } from 'react';
import { useSetState } from 'ahooks';
import styles from './tiaoshi.less';
import { tiaoShiList, tiaoShiEdit } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';

// TODO
const Tiaoshi = (props = {}) => {
  const [state, setState] = useSetState({
    spinLoading: true,
    list: [],
  });

  const onInit = async () => {
    const params = {
      deptNum: Object.keys(props?.selectDeptObj || {})[0],
    };
    let res = await tiaoShiList(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({
        spinLoading: false,
        list: res?.data || [],
      });
    } else {
      setState({
        spinLoading: false,
      });
    }
  };

  const onEdit = async (obj = {}) => {
    await tiaoShiEdit(obj);
  };

  useEffect(() => {
    onInit();
  }, []);

  return (
    <div className={styles.tiaoshi}>
      {state?.list?.map((l) => {
        return (
          <div key={l?.label} onClick={() => onEdit(l)}>
            {l?.label || ''}：{l?.name || ''}
          </div>
        );
      })}
    </div>
  );
};
export default Tiaoshi;
