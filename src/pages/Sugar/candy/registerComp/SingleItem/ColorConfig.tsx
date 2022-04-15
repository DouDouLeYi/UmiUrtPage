import { Button, Form, Input, Table } from 'antd';
import React, { useState } from 'react';
import { useDynamicList } from 'ahooks';
import styles from './index.less';
import ColorPicker from '../../components/filePanel/components/colorpicker';

interface Item {
  status?: string;
  bc?: string;
  memo?: string;
}

export default () => {
  const { list, remove, getKey, move, push, sortList } = useDynamicList<Item>([
    {
      status: '1',
      bc: 'red',
    },
    {
      status: '2',
      bc: 'green',
    },
  ]);

  const [form] = Form.useForm();

  const [result, setResult] = useState('');

  const [textValue, setTextValue] = useState('status');

  const columns: any = [
    {
      title: '状态值',
      dataIndex: 'status',
      key: 'status',
      render: (text: string, row: Item, index: number) => (
        <>
          <Form.Item name={['params', getKey(index), 'status']} initialValue={text} noStyle>
            <Input style={{ width: 120, marginRight: 16 }} />
          </Form.Item>
        </>
      ),
    },
    {
      key: 'bc',
      title: '背景色',
      dataIndex: 'bc',
      render: (text: string, row: Item, index: number) => (
        <>
          <Form.Item name={['params', getKey(index), 'bc']} initialValue={text} noStyle>
            <ColorPicker
              color={text || '#fff'}
              onChange={(c: string) => {
                console.log(c);
              }}
            />
          </Form.Item>
        </>
      ),
    },
    {
      key: 'op',
      align: 'center',
      title: (
        <a style={{ marginTop: 8 }} onClick={() => push({})}>
          添加
        </a>
      ),
      dataIndex: 'bc',
      render: (text: string, row: Item, index: number) => (
        <>
          <a style={{ color: 'red' }} onClick={() => remove(index)}>
            删除
          </a>
        </>
      ),
    },
  ];

  return (
    <div className={styles.drawercontent}>
      <span style={{ width: '50px' }}>取值key:&nbsp;</span>
      <Input
        placeholder="请输入取值key"
        value={textValue}
        onChange={(e) => {
          setTextValue(e.target.value);
        }}
        style={{
          width: 'auto',
        }}
      />
      <Form form={form}>
        <Table
          columns={columns}
          dataSource={list}
          rowKey={(r: Item, index: number) => getKey(index).toString()}
          pagination={false}
        />
      </Form>
    </div>
  );
};
