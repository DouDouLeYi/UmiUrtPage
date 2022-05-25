import React, { useEffect, useState } from 'react';
import { Modal, Space, Button, Form } from 'antd';
// @ts-ignore
import TRNotification from '#/utils/notification';
import { ExclamationCircleOutlined } from '#/utils/antdIcons';
import styles from './index.less';
interface messageModalProps {
  onPress: () => void;
  onOk?: Function;
  message: string;
  isShow?: boolean;
}
const MessageModal: React.FC<messageModalProps> = ({ onPress, onOk, message, isShow = true }) => {
  const [visible, setVisible] = useState(false); // modal
  useEffect(() => {
    setVisible(true);
  }, []);
  const _onCancel = () => {
    setVisible(false);
    onPress();
  };
  const _onOk = () => {
    onOk && onOk();
    _onCancel();
  };
  return (
    <Modal
      visible={visible}
      centered={true}
      bodyStyle={{
        backgroundColor: '#3A3A3A',
        color: '#fff',
        padding: '24px',
        borderRadius: '6px',
        minHeight: '110px',
        fontSize: '14px',
        display: 'flex',
      }}
      onCancel={_onCancel}
      onOk={_onOk}
      footer={false}
      width={408}
    >
      <div className={styles.messageContainer}>
        <div className={styles.message}>
          <ExclamationCircleOutlined className={styles.icon} />
          <div style={{ marginLeft: '20px', color: '#ffffff' }}>{message}</div>
        </div>
        <div className={`${styles.footer} ${isShow ? null : styles.show}`}>
          <Space>
            <Button onClick={_onCancel} style={{ borderRadius: '5px' }}>
              取消
            </Button>
            <Button
              type="primary"
              onClick={_onOk}
              style={{ borderRadius: '5px', backgroundColor: '#18A0FB' }}
            >
              确定
            </Button>
          </Space>
        </div>
      </div>
    </Modal>
  );
};

class Message {
  __key__ = '';
  show = (message, isShow: boolean, onOk?: Function) => {
    if (this.__key__ !== '') {
      return;
    }
    this.__key__ = String(Date.now());
    TRNotification.add({
      key: this.__key__,
      content: (
        <MessageModal
          onOk={onOk}
          isShow={isShow}
          message={message}
          onPress={() => {
            TRNotification.remove(this.__key__);
            this.__key__ = '';
          }}
        />
      ),
      duration: null,
      dismiss: this.dismiss,
    });
  };
  dismiss = (clear: boolean) => {
    if (clear) {
      TRNotification.clear();
    } else {
      TRNotification.remove(this.__key__);
    }
    this.__key__ = '';
  };
}
const message = new Message();
export default message;
