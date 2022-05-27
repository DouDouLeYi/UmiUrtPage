import React, { useEffect, useState } from 'react';
import { Modal } from 'antd';
// @ts-ignore
import TRNotification from '#/utils/notification';
import { CloseCircleOutlined } from '#/utils/antdIcons';
import OperationHistory from '../OperationHistory';
import type { operationHistoryType } from '../OperationHistory/helper';
import styles from './index.less';

interface OperationHistoryProps {
  onPress: () => void;
}

const OperationHistoryModal: React.FC<OperationHistoryProps & operationHistoryType> = ({
  onPress,
  ...otherProps
}) => {
  const [visible, setVisible] = useState(false); // modal
  useEffect(() => {
    setVisible(true);
  }, []);
  const _onCancel = () => {
    canCelOk();
  };
  const canCelOk = () => {
    setVisible(false);
    onPress();
  };
  return (
    <Modal
      visible={visible}
      closable={false}
      wrapClassName={styles.modalContainer}
      bodyStyle={{ color: '#fff', padding: '24px' }}
      onCancel={_onCancel}
      footer={false}
      maskClosable={false}
      width={'100%'}
    >
      <div className={styles.parmarsContainer}>
        <div className={styles.title}>
          <div className={styles.leftWord}>
            <span style={{ color: '#9DA0A6' }}>尖峰平谷时段配置/</span>
            <span>操作记录</span>
          </div>
          <div onClick={_onCancel}>
            <CloseCircleOutlined className={styles.closeBtn} />
          </div>
        </div>
        <OperationHistory {...otherProps} />
      </div>
    </Modal>
  );
};

class Operation {
  __key__ = '';
  show = (props: operationHistoryType) => {
    if (this.__key__ !== '') {
      return;
    }
    this.__key__ = String(Date.now());
    TRNotification.add({
      key: this.__key__,
      content: (
        <OperationHistoryModal
          {...props}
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
const operationHistory = new Operation();
export default operationHistory;
