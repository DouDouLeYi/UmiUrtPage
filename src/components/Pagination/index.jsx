import React, { forwardRef, useImperativeHandle, useEffect } from 'react';
import styles from './index.less';
import zhCN from 'antd/lib/locale/zh_CN';
import { useSetState } from 'ahooks';
import { Pagination, ConfigProvider } from 'antd';

const TRPagination = forwardRef((_props = {}, ref) => {
  const [state, setState] = useSetState({
    ..._props,
  });

  useEffect(() => {
    setState({ ...(_props || {}) });
  }, [_props]);

  useImperativeHandle(ref, () => {
    return {};
  });

  return (
    <div className={styles.pagination}>
      <ConfigProvider locale={zhCN}>
        <Pagination
          size={state?.size || 'small'}
          current={state?.currentPage || 1}
          pageSize={state?.pageSize || 10}
          total={state?.total || 0}
          showSizeChanger={state?.showSizeChanger}
          showQuickJumper={state?.showQuickJumper}
          onShowSizeChange={() => _props?.onShowSizeChange && _props?.onShowSizeChange()}
          onChange={() => _props?.paginationChange && _props?.paginationChange()}
        />
      </ConfigProvider>
      {state?.showSizeText ? (
        <span className={styles.pagination_page}>{state?.pageSize || 10}条/页</span>
      ) : null}
    </div>
  );
});

export default TRPagination;
