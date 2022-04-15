import React, { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification.js';
import { Modal, Form, Input } from 'antd';
import { addFolder } from '@/services/sugar.js';
import { HttpCode } from '#/utils/contacts.js';
import Message from '#/components/Message/index.jsx';

function NewFolder({ onPress }) {
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    setVisible(true);
  }, []);
  const handleOk = async () => {
    const values = await form.validateFields();
    const res = await addFolder(values.name);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setVisible(false);
      onPress({ index: 1 });
    } else {
      Message.error(res?.message || '新建失败');
    }
  };
  const handleCancel = () => {
    setVisible(false);
    onPress({ index: 0 });
  };

  return (
    <Modal title={'新建文件夹'} visible={visible} onOk={handleOk} onCancel={handleCancel}>
      <Form form={form}>
        <Form.Item name="name" rules={[{ required: true, message: '请输入文件名' }]}>
          <Input />
        </Form.Item>
      </Form>
    </Modal>
  );
}

class OpenModalClass {
  __key__ = '';
  show = () => {
    return new Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      TRNotification.add({
        key: this.__key__,
        content: (
          <NewFolder
            onPress={(reslt: unknown) => {
              TRNotification.remove(this.__key__);
              this.__key__ = '';
              resolve(reslt);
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

const drawer = new OpenModalClass();
export default drawer;
