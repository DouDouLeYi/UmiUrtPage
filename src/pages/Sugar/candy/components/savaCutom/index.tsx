import { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification.js';
import { Modal, Form, Input } from 'antd';
import PropTypes from 'prop-types';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const SavaCutom = (props) => {
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
  }, []);

  const onCancel = () => {
    setVisible(false);
    props.onPress({ index: 0 });
  };
  const onOk = async () => {
    const values = await form.validateFields();
    setVisible(false);
    props.onPress({ index: 1, ...values });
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
      <Form
        form={form}
        {...layout}
        initialValues={{
          ...props,
        }}
      >
        <Form.Item
          label="组件名称"
          required
          name="cutomName"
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
  show = (props) => {
    return new window.Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      this.__key__ = String(Date.now());
      TRNotification.add({
        key: this.__key__,
        content: (
          <SavaCutom
            {...props}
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
