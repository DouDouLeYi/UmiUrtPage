import { Input, Popconfirm } from 'antd';
import React from 'react';

export const handleColumns = ({ addPrams, confirmDelete, key, changeTableInput }) => {
  return [
    {
      title: 'key',
      dataIndex: 'keys',
      key: 'keys',
      render: (text, record, index) => {
        return (
          <Input
            value={text}
            onChange={(e) => changeTableInput(e.target.value, key, 'keys', index)}
          />
        );
      },
    },
    {
      title: 'value',
      key: 'value',
      dataIndex: 'value',
      render: (text, record, index) => {
        return (
          <Input
            value={text}
            onChange={(e) => changeTableInput(e.target.value, key, 'value', index)}
          />
        );
      },
    },
    {
      title: () => {
        return <div onClick={() => addPrams(key)}>添加</div>;
      },
      dataIndex: 'operation',
      key: 'operation',
      render: (text, record, index) => {
        return (
          <Popconfirm
            title="确定删除吗?"
            onConfirm={() => {
              confirmDelete(index, key);
            }}
            okText="确定"
            cancelText="取消"
          >
            <div style={{ width: 30 }}>删除</div>
          </Popconfirm>
        );
      },
    },
  ];
};
