import { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification.js';
import { Modal, Form, Input } from 'antd';
import { addFolder } from '@/services/sugar.js';
import { HttpCode } from '#/utils/contacts.js';
import Message from '#/components/Message/index.jsx';
import { FileAddOutlined } from '#/utils/antdIcons.js';
import styles from './index.less';

interface IPress {
  onPress: Function;
}
interface IProps {
  title?: string;
  name: string;
  isAddFolder?: boolean;
}

function NewFolder(props: IProps & IPress) {
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    setVisible(true);
  }, []);
  const handleOk = async () => {
    const values = await form.validateFields();
    if (props.isAddFolder) {
      const res = await addFolder(values.name);
      if (res?.statusCode === HttpCode.SUCCESS) {
        setVisible(false);
        props.onPress({ index: 1, ...values });
      } else {
        Message.error(res?.message || '新建失败');
      }
    } else {
      props.onPress({ index: 1, ...values });
      setVisible(false);
    }
  };
  const handleCancel = () => {
    setVisible(false);
    props.onPress({ index: 0 });
  };

  const titleNode = () => {
    return (
      <div className="title_node">
        <div className="title_node_icon">
          <FileAddOutlined />
        </div>
        <span className="title_node_text">{props.title || '新建'}</span>
      </div>
    );
  };

  return (
    <Modal
      title={titleNode()}
      visible={visible}
      width="412px"
      wrapClassName={styles.newFolder}
      footer={[
        <a key="back" onClick={handleCancel} className={styles.back}>
          取消
        </a>,
        <a key="submit" type="primary" onClick={handleOk} className={styles.submit}>
          保存
        </a>,
      ]}
    >
      <Form
        form={form}
        initialValues={{
          [props?.name || 'name']: props[props?.name] === 'name' ? '' : props[props?.name] || '',
        }}
      >
        <Form.Item name={props?.name || 'name'} rules={[{ required: true, message: '' }]}>
          <Input />
        </Form.Item>
      </Form>
    </Modal>
  );
}

class OpenModalClass {
  __key__ = '';
  show = (props: IProps) => {
    return new Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      TRNotification.add({
        key: this.__key__,
        content: (
          <NewFolder
            {...props}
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
