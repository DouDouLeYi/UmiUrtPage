import React, { useEffect } from 'react';
import _ from 'lodash';
import styles from './index.less';
import TableTd from './tableTd';
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
import { useMount, useSetState } from 'ahooks';

const StringTable = (_props = {}) => {
  const [state, setState] = useSetState({
    tableColumns: [],
    clickObj: {},
  });

  const setColumns = () => {
    let list = _.map(_props?.tableColumns || [], (_t) => {
      return {
        ..._t,
        render: (text) => {
          return (
            <span
              className={`${styles.string_slide} ${!state.isClick ? styles.string_cursor : ''}`}
            >
              {text || 0}
            </span>
          );
        },
      };
    });
    setState({
      tableColumns: list,
    });
  };

  const _onInit = () => {
    setColumns();
  };

  useMount(() => {
    _onInit();
  });

  useEffect(() => {
    setColumns();
  }, [_props.checkData]);

  return (
    <div className={styles.string}>
      <AntdBaseTable
        className={['compact', 'dark'].join(' ')}
        columns={state?.tableColumns || []}
        dataSource={_props?.tableData || []}
        defaultColumnWidth={
          (_props?.size?.width - (_props?.deptNum === 'all' ? 160 : 155)) /
          (state?.tableColumns?.length - 1 > 14
            ? state?.tableColumns?.length - 3
            : state?.tableColumns?.length - 1)
        }
        pagination={false}
        useVirtual={true}
        style={{ height: 200, overflow: 'auto' }}
        components={{
          Cell: (row) => {
            return <TableTd val={{ ...row, renderType: 'table', singelShow: {} }} {..._props} />;
          },
        }}
      />
    </div>
  );
};

export default StringTable;
