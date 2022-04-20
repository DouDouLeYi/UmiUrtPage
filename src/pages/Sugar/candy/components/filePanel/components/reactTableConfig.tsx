import React, { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification';
import { Input, Modal, Table, Popconfirm, Button } from 'antd';
import { s8 } from '@topology/core';
import { describe } from '../helper';

interface ITableModalClassProps {
  dataSource: any;
  columns: any;
}
interface ITableModal extends ITableModalClassProps {
  onPress: Function;
  type?: string;
  id?: string;
}
function ReactTableConfig(props: ITableModal) {
  const [visible, setVisible] = useState(true);
  const [dataSource, setDataSource] = useState<any>(props.dataSource);
  let count = 1;
  const handleColumns = () => {
    const result = props.columns.map((n) => {
      if (n?.editable === false) {
        return n;
      }
      return {
        ...n,
        render: (val, record, ind) => {
          return (
            <Input
              key={'dataSourceInput' + ind}
              onChange={(e) => handleInput(e.target.value, ind, n.dataIndex)}
              defaultValue={val}
              size={'small'}
            />
          );
        },
      };
    });
    result.push({
      title: () => {
        return (
          <div style={{ color: '#1890ff', cursor: 'pointer' }} onClick={add}>
            添加
          </div>
        );
      },
      width: 70,
      dataIndex: 'operation',
      key: 'operation',
      render: (text, record, index) => {
        if (describe[record.likely || '']) {
          return null;
        }
        return (
          <Popconfirm
            title="确定删除吗?"
            onConfirm={() => onDelete(index)}
            okText="确定"
            cancelText="取消"
          >
            <div style={{ cursor: 'pointer' }}>删除</div>
          </Popconfirm>
        );
      },
    });
    return result;
  };
  const handleOk = () => {
    setVisible(false);
    props.onPress({ dataSource, columns: props.columns });
  };
  const handleCancel = () => {
    setVisible(false);
    props.onPress(null);
  };
  const handleInput = (value: string, index: number, key: 'lvalue' | 'likely') => {
    const arr: any = dataSource.slice();
    arr[index][key] = value;
    setDataSource(arr);
  };
  const add = () => {
    if (props.type === 'main-select') {
      const oneData = { label: '', value: s8() };
      setDataSource([...dataSource, oneData]);
    } else {
      setDataSource([...dataSource, {}]);
    }
  };
  const onDelete = (index) => {
    const result = dataSource.filter((n, ind) => ind !== index);
    setDataSource([...result]);
  };
  return (
    <Modal title={''} visible={visible} onOk={handleOk} onCancel={handleCancel} width={670}>
      <Table
        rowKey={() => {
          count++;
          return count;
        }}
        dataSource={dataSource}
        size={'small'}
        pagination={false}
        scroll={{ y: 300 }}
        columns={handleColumns()}
      />
    </Modal>
  );
}

class ReactTableConfigClass {
  show = (params: ITableModalClassProps, key: string, type?: string) => {
    return new Promise((resolve) => {
      if (!key) {
        return;
      }
      TRNotification.add({
        key: key,
        content: (
          <ReactTableConfig
            {...params}
            type={type}
            onPress={(data: {}) => {
              // this.dismiss(key);
              resolve(data);
            }}
          />
        ),
        duration: null,
      });
    });
  };

  dismiss = (key: string) => {
    TRNotification.remove(key);
  };
}

const drawer = new ReactTableConfigClass();
export default drawer;
