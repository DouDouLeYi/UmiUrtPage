import React, { useEffect, useState } from 'react';
import { Modal } from 'antd';
// @ts-ignore
import TRNotification from '#/utils/notification';
import SettingParmars from '../SettingParmars';
import MessageModal from '../MessageModal';
import { CloseCircleOutlined } from '#/utils/antdIcons';
import type { settingParmarsProps } from '../SettingParmars/helper';
import styles from './index.less';

interface InstructionsProps {
  onPress: () => void;
}

const InstructionsModal: React.FC<InstructionsProps & settingParmarsProps> = ({
  onPress,
  ...otherProps
}) => {
  const [visible, setVisible] = useState(false); // modal
  useEffect(() => {
    setVisible(true);
  }, []);
  const _onCancel = () => {
    MessageModal.show('当前信息将不被保存，是否继续？', true, canCelOk);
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
      bodyStyle={{ backgroundColor: '#161A1D', color: '#fff', padding: '24px' }}
      onCancel={_onCancel}
      footer={false}
      maskClosable={false}
      width={'100%'}
    >
      <div className={styles.parmarsContainer}>
        <div className={styles.title}>
          <div className={styles.leftWord}>
            <span style={{ color: '#9DA0A6' }}>尖峰平谷时段配置/</span>
            <span>下发指令</span>
          </div>
          <div onClick={_onCancel}>
            <CloseCircleOutlined className={styles.closeBtn} />
          </div>
        </div>
        <SettingParmars {...otherProps} onCloseModel={_onCancel} canCelOk={canCelOk} />
      </div>
    </Modal>
  );
};

class Instructions {
  __key__ = '';
  show = (props: settingParmarsProps) => {
    if (this.__key__ !== '') {
      return;
    }
    this.__key__ = String(Date.now());
    TRNotification.add({
      key: this.__key__,
      content: (
        <InstructionsModal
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
const instructions = new Instructions();
export default instructions;
