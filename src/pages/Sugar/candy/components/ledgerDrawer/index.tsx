import React, { useState, useEffect, useRef } from 'react';
import { Drawer, ConfigProvider } from 'antd';
import TRNotification from '#/utils/notification';
import Empty from '#/components/Empty/index';
import { ImageRes } from '@/assets/img/control/index';
import styles from './index.less';
import FormComponents from '@/pages/Sugar/candy/formComponents';
import zhCN from 'antd/es/locale/zh_CN';
import type { PropsWithChildren } from 'react';
import { column } from './helper';
import { queryListAssetPercentage } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts.js';
import message from '#/components/Message/index';

interface LedgerProps {
  onOk?: Function;
  isShow?: boolean;
  // column: any[];
  span?: number;
  initialValue: object;
  staticParams: Record<string, any>;
}
interface LedgerModalProps {
  onPress: Function;
}

const LedgerDrawer: React.FC<LedgerProps & LedgerModalProps> = (
  props: PropsWithChildren<LedgerProps & LedgerModalProps>,
) => {
  const { onPress } = props;
  const [visible, setVisible] = useState(false);
  const formRef = useRef();
  useEffect(() => {
    setVisible(true);
    onPercentage();
  }, []);
  const onClose = () => {
    setVisible(false);
    onPress({ index: 0 });
  };
  const onPercentage = async () => {
    const params = {
      assetNums: [props.assetnum],
    };
    const res = await queryListAssetPercentage(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
    } else {
      message.error(res.message || '请求失败');
    }
  };
  return (
    <Drawer
      placement={'right'}
      destroyOnClose={true}
      closable={false}
      onClose={onClose}
      visible={visible}
      width={'1000px'}
    >
      <div className={styles.container}>
        <ConfigProvider locale={zhCN}>
          <FormComponents
            ref={formRef}
            column={column}
            span={24}
            formData={props.initialValue}
            staticParams={props.staticParams}
            formContext={'edit'}
          />
        </ConfigProvider>
      </div>
    </Drawer>
  );
};

class LedgerModal {
  __key__ = '';
  show = (params: LedgerProps = { initialValue: {}, staticParams: {} }) => {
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
