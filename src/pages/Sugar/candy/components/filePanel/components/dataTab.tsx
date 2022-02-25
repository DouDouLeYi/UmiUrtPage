import type { PropsWithChildren } from 'react';
import React from 'react';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import styles from '@/pages/Sugar/candy/components/filePanel/index.less';
import { Input, Table } from 'antd';
import type { Pen } from '@topology/core';
import _ from 'lodash';
import { useClickAway } from 'ahooks';

interface TrPen extends Pen {
  data?: any;
  cType?: string;
}

export default function (props: PropsWithChildren<PanelProps>) {
  const activePen: TrPen = props.config.getTopology()?.store?.active?.[0] ?? {};
  const [dataList, setDataList] = React.useState<any>([]);
  const [dataStr, setDataStr] = React.useState<string>('');

  React.useEffect(() => {
    if (activePen.cType === 'tianrun') {
      if (_.isObject(activePen.data)) {
        const array: { likely: string; lvalue: any }[] = [];
        Object.keys(activePen.data).forEach((value: string) => {
          array.push({ likely: value, lvalue: activePen.data[value] || '' });
        });
        setDataList(array);
      }
    } else {
      setDataStr(
        _.isObject(activePen.data)
          ? JSON.stringify(activePen.data, null, 2)
          : String(activePen?.data || ''),
      );
    }
  }, [activePen.data]);
  useClickAway(
    () => {
      try {
        props.config.getTopology()?.setValue({ id: activePen.id, data: JSON.parse(dataStr) });
      } catch {
        props.config.getTopology()?.setValue({ id: activePen.id, data: dataStr });
      }
    },
    () => document.getElementById('use-click-away-button'),
  );

  const dateRender = () => {
    if (activePen.cType === 'tianrun') {
      return (
        <div className={styles.table}>
          <Table
            dataSource={dataList.filter((n: any) => n.likely !== 'typeName')}
            size={'small'}
            rowKey={'likely'}
            pagination={false}
            columns={[
              { title: '属性名', dataIndex: 'likely' },
              {
                title: '属性值',
                dataIndex: 'lvalue',
                render: (val) => {
                  return <Input value={val} size={'small'} />;
                },
              },
              { title: '操作', dataIndex: 'options' },
            ]}
          />
        </div>
      );
    }
    return (
      <Input.TextArea
        id={'use-click-away-button'}
        className={styles.textarea}
        value={dataStr}
        onChange={(event) => {
          setDataStr(event.target.value);
        }}
      />
    );
  };
  return (
    <React.Fragment>
      <div className={styles.cell}>
        <label>{`ID：`}</label>
        <Input value={activePen.id} size={'small'} />
      </div>
      <div className={`${styles.title} ${styles.data_title}`}>数据</div>
      {dateRender()}
    </React.Fragment>
  );
}
