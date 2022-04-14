import { useState } from 'react';
import TRNotification from '#/utils/notification.js';
import { Modal, Form, Input } from 'antd';
import PropTypes from 'prop-types';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const FormItem = Form.Item;

const TrModel = ({ onPress }) => {
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(false);
  const onCancel = () => {
    setVisible(false);
    onPress({ index: 0 });
  };
  const onOk = () => {
    setVisible(false);
    onPress({ index: 1 });
  };
  return (
    <Modal
      title={'配置'}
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
        <FormItem
          label="部门编码"
          name="deptNum"
          rules={[{ required: true, message: '请输入部门编码' }]}
        >
          <Input />
        </FormItem>
      </Form>
    </Modal>
  );
};

class ModalClass {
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
          <TrModel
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

TrModel.propTypes = {
  onPress: PropTypes.func,
};
const drawer = new ModalClass();
export default drawer;
