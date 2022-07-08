import React, { useState, useEffect } from 'react';
import { Drawer } from 'antd';
import TRNotification from '#/utils/notification';
import Empty from '#/components/Empty/index';
import { ImageRes } from '@/assets/img/control/index';

interface LedgerProps {
  onPress: Function;
  onOk?: Function;
  isShow?: boolean;
}

const LedgerDrawer: React.FC<LedgerProps> = (props) => {
  const { onPress } = props;
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    setVisible(true);
  }, []);
  const onClose = () => {
    setVisible(false);
    onPress({ index: 0 });
  };

  return (
    <Drawer
      placement={'right'}
      destroyOnClose={true}
      closable={false}
      onClose={onClose}
      visible={visible}
    >
      <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
    </Drawer>
  );
};

class LedgerModal {
  __key__ = '';
  show = (params = {}) => {
    return new Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      TRNotification.add({
        key: this.__key__,
        content: (
          <LedgerDrawer
            {...params}
            onPress={(reslt) => {
              TRNotification.remove(this.__key__);
              this.__key__ = '';
              resolve(reslt);
            }}
          />
        ),
        dismiss: this.dismiss,
        duration: null,
      });
    });
  };

  dismiss = () => {
    TRNotification.remove(this.__key__);
    this.__key__ = '';
  };
}
const ledgerModal = new LedgerModal();
export default ledgerModal;
