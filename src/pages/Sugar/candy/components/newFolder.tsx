import { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification.js';
import { Modal, Form, Input, Button } from 'antd';
import styles from './index.less';
import emitter from '#/utils/events';
import _ from 'lodash';
import ModelTitle from '@/assets/img/Sugar/ModelTitle.svg';

interface IFolder {
  onPress: Function;
}
interface IProps {
  title?: string;
  name: string;
  callBackFn?: Function;
}

function NewFolder(props: IProps & IFolder) {
  useEffect(() => {
    emitter.addListener('CancelNewFolder', onFolderCancel);
    return () => {
      emitter.removeListener('CancelNewFolder', onFolderCancel);
    };
  }, []);
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(true);
  const [loading, _setLoading] = useState(false);
  useEffect(() => {
    setVisible(true);
  }, []);
  const handleOk = async () => {
    const values = await form.validateFields();
    if (props?.callBackFn) {
      props.callBackFn({ ..._.omit(props, ['title', 'name', 'callBackFn']), ...values });
    } else {
      setVisible(false);
      props.onPress({ index: 1, data: values });
    }
  };
  const handleCancel = () => {
    setVisible(false);
    props.onPress({ index: 0 });
  };
  const onFolderCancel = () => {
    handleCancel();
  };
  const titleNode = () => {
    return (
      <div className="title_node">
        <div className="title_node_icon">
          <img src={ModelTitle} />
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
          rules={[
            { required: true, message: '该字段只能输入文字或者特殊符号' },
            { whitespace: true, message: '该字段只能输入文字或者特殊符号' },
          ]}
        >
          <Input
            maxLength={50}
            placeholder={`请输入${props?.title ? props.title + '名称' : '内容'}`}
          />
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
