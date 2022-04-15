import { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification.js';
import { Modal, Form, Input, Card } from 'antd';
import PropTypes from 'prop-types';
import type { ITrModel, IProps, ICulums } from './helper';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const FormItem = Form.Item;

const Model = ({ onPress, trProps }) => {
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

  const hanldeFormItem = (item: IProps) => {
    switch (item.cType) {
      case 'tianrun':
        return (
          <Card title={item.cType}>
            {(item.culums as ICulums[]).map((c) => (
              <FormItem
                key={c.label}
                label={c.label}
                name={[item.id, c.name]}
                rules={[
                  {
                    required: c.required ?? false,
                    message: '请输入',
                  },
                ]}
              >
                <Input />
              </FormItem>
            ))}
          </Card>
        );
      default:
        return (
          <Card title={item.cType}>
            {(item.culums as ICulums[]).map((c) => (
              <FormItem
                key={c.label}
                label={c.label}
                name={[item.id, c.name]}
                rules={[
                  {
                    required: c.required ?? false,
                    message: '请输入',
                  },
                ]}
              >
                <Input.TextArea />
              </FormItem>
            ))}
          </Card>
        );
    }
  };

  return (
    <Modal
      title={trProps?.title || '配置'}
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
        {trProps?.props?.map((item: IProps) => {
          return hanldeFormItem(item);
        })}
      </Form>
    </Modal>
  );
};

class ModalClass {
  __key__ = '';
  show = (trProps: ITrModel) => {
    return new window.Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      this.__key__ = String(Date.now());
      TRNotification.add({
        key: this.__key__,
        content: (
          <Model
            trProps={trProps}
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

Model.propTypes = {
  onPress: PropTypes.func,
  props: PropTypes.object,
};
const TrModel = new ModalClass();
export default TrModel;
