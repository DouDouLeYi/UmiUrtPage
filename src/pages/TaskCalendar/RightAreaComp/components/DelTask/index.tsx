import React, { useEffect, useState } from 'react';
import { Modal, Space, Button, Input, message } from 'antd';
import { useDebounceFn } from 'ahooks';
import { ExclamationCircleOutlined } from '#/utils/antdIcons';
// @ts-ignore
import TRNotification from '#/utils/notification';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import { delTaskApi } from '../../../service';
import styles from './index.less';
interface delModalProps {
  onPress: () => void;
  id: string;
  handelFreshPage: Function;
}
const DelTask: React.FC<delModalProps> = ({ onPress, id, handelFreshPage }) => {
  const [visible, setVisible] = useState(false); // modal
  const [delReason, setdelReason] = useState<string>();
  const [delLoding, setDelLoding] = useState<boolean>(false);
  useEffect(() => {
    setVisible(true);
  }, []);
  const _onCancel = () => {
    setVisible(false);
    onPress();
  };
  const { run } = useDebounceFn(
    () => {
      _onOk();
    },
    {
      wait: 500,
    },
  );
  const _onOk = async () => {
    if (delReason) {
      setDelLoding(true);
      const res = await delTaskApi({ id, remark: delReason });
      if (res?.statusCode === HttpCode.SUCCESS) {
        _onCancel();
        handelFreshPage();
      } else {
        message.error(res.message || '删除失败');
      }
      setDelLoding(false);
    }
  };
  return (
    <Modal
      visible={visible}
      centered={true}
      bodyStyle={{
        backgroundColor: '#222629',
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
      width={348}
    >
      <div className={styles.messageContainer}>
        <div className={styles.message}>
          <ExclamationCircleOutlined className={styles.icon} />
          <div style={{ marginLeft: '15px', color: '#ffffff', fontSize: '18px' }}>删除</div>
        </div>
        <Input
          placeholder="删除原因"
          onChange={(e) => setdelReason(e.target.value)}
          maxLength={100}
        />
        <div className={`${styles.footer}`}>
          <Space>
            <Button onClick={_onCancel} style={{ borderRadius: '5px' }}>
              取消
            </Button>
            <Button
              type="primary"
              onClick={run}
              loading={delLoding}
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

class DelTaskModal {
  __key__ = '';
  show = (id: string, handelFreshPage: Function) => {
    if (this.__key__ !== '') {
      return;
    }
    this.__key__ = String(Date.now());
    TRNotification.add({
      key: this.__key__,
      content: (
        <DelTask
          id={id}
          handelFreshPage={handelFreshPage}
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
const delTaskModal = new DelTaskModal();
export default delTaskModal;
