import { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification.js';
import { Modal, Form, Input, Spin } from 'antd';
import PropTypes from 'prop-types';
import { getMenuIconList } from '@/services/sugar.js';
import { HttpCode } from '#/utils/contacts.js';
import { getDvaApp } from 'umi';
import style from './index.less';
import classnames from 'classnames';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

interface IIcon {
  icon: string;
}

const SavaCutom = ({ onPress }) => {
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
  }, []);

  const onCancel = () => {
    setVisible(false);
    onPress({ index: 0 });
  };
  const onOk = async () => {
    const values = await form.validateFields();
    setVisible(false);
    onPress({ index: 1, values });
  };

  return (
    <Modal
      title={'新增组合组件'}
      centered={true}
      closable={false}
      okText="提交"
      cancelText="取消"
      maskClosable={false}
      visible={visible}
      onCancel={onCancel}
      onOk={onOk}
    >
      <Form form={form} {...layout}>
        <Form.Item
          label="组件名称"
          required
          name="name"
          rules={[{ required: true, message: '请输入组件名称' }]}
        >
          <Input />
        </Form.Item>
      </Form>
    </Modal>
  );
};

class TRSavaCutomModal {
  __key__ = '';
  show = () => {
    return new window.Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      this.__key__ = String(Date.now());
      TRNotification.add({
        key: this.__key__,
        content: (
          <SavaCutom
            onPress={(reslt) => {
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
}
SavaCutom.propTypes = {
  onPress: PropTypes.func,
};

const SavaCutomModal = new TRSavaCutomModal();
export default SavaCutomModal;
