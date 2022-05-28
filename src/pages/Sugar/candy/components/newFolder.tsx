import { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification.js';
import { Modal, Form, Input, Button } from 'antd';
import { FileAddOutlined } from '#/utils/antdIcons.js';
import styles from './index.less';
import type { OPERATION_TYPE } from '@/pages/Sugar/helper';
import type { FOLDER_TYPE } from '@/pages/Sugar/helper';

interface IFolder {
  onPress: Function;
}
interface IProps {
  title?: string;
  name: string;
  folderType?: FOLDER_TYPE;
  memberType?: OPERATION_TYPE;
}

enum FOLDER_TRANSLATE {
  ADD_FOLDER = '新建',
  EDIT_FOLDER = '修改',
}

function NewFolder(props: IProps & IFolder) {
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(true);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setVisible(true);
  }, []);
  const handleOk = async () => {
    const values = await form.validateFields();
    props.onPress({ index: 1, data: values });
    setVisible(false);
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
        <span className="title_node_text" style={{ marginLeft: '5px' }}>
          {props?.title ?? ''}
        </span>
      </div>
    );
  };
  return (
    <Modal
      title={titleNode()}
      visible={visible}
      width="412px"
      onCancel={handleCancel}
      wrapClassName={styles.newFolder}
      footer={[
        <Button key="back" onClick={handleCancel} className={styles.back}>
          取消
        </Button>,
        <Button
          key="submit"
          type="primary"
          onClick={handleOk}
          loading={loading}
          className={styles.submit}
        >
          保存
        </Button>,
      ]}
    >
      <Form
        form={form}
        initialValues={{
          [props?.name || 'name']: props[props?.name] === 'name' ? '' : props[props?.name] || '',
        }}
      >
        <Form.Item
          name={props?.name || 'name'}
          rules={[{ required: true, message: '请输入内容' }, { whitespace: true }]}
        >
          <Input maxLength={50} placeholder={'请输入内容'} />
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
