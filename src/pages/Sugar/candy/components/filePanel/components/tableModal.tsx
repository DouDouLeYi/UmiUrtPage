import React, { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification';
import { Input, Modal, Table, Popconfirm } from 'antd';
import { describe } from '../helper';

interface IDataSource {
  likely?: string;
  lvalue?: string;
}

interface ITableModalClassProps {
  dataSource: IDataSource[];
}
interface ITableModal extends ITableModalClassProps {
  onPress: Function;
}
function TableModal(props: ITableModal) {
  const [visible, setVisible] = useState(true);
  const [dataSource, setDataSource] = useState<IDataSource[]>([]);
  let count = 1;
  useEffect(() => {
    setDataSource(props.dataSource);
  }, [props.dataSource]);
  const handleOk = () => {
    setVisible(false);
    props.onPress(dataSource);
  };
  const handleCancel = () => {
    setVisible(false);
    props.onPress(null);
  };
  const handleInput = (value: string, index: number, key: 'lvalue' | 'likely') => {
    const arr: IDataSource[] = dataSource.slice();
    arr[index][key] = value;
    setDataSource(arr);
  };
  const add = () => {
    setDataSource([...dataSource, {}]);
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
        columns={[
          {
            title: '描述',
            dataIndex: 'describe',
            width: 110,
            render: (val, record) => {
              return <div>{describe[record.likely || '']}</div>;
            },
          },
          {
            title: '属性名',
            dataIndex: 'likely',
            render: (val, record, ind) => {
              if (describe[record.likely || '']) {
                return <div>{val}</div>;
              }
              return (
                <Input
                  key={'likelyInput' + ind}
                  onChange={(e) => handleInput(e.target.value, ind, 'likely')}
                  defaultValue={val}
                  size={'small'}
                />
              );
            },
          },
          {
            title: '属性值',
            dataIndex: 'lvalue',
            render: (val, record, ind) => {
              return (
                <Input
                  key={'lvalueInput' + ind}
                  onChange={(e) => handleInput(e.target.value, ind, 'lvalue')}
                  defaultValue={val}
                  size={'small'}
                />
              );
            },
          },
          {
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
          },
        ]}
      />
    </Modal>
  );
}

class TableModalClass {
  show = (params: ITableModalClassProps, key: string) => {
    return new Promise((resolve) => {
      if (!key) {
        return;
      }
      TRNotification.add({
        key: key,
        content: (
          <TableModal
            {...params}
            onPress={(data: []) => {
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

const drawer = new TableModalClass();
export default drawer;
