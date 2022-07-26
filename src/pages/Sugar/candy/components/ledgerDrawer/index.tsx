import React, { useState, useEffect, useRef } from 'react';
import { Drawer, ConfigProvider, Spin } from 'antd';
import TRNotification from '#/utils/notification';
import Empty from '#/components/Empty/index';
import { ImageRes } from '@/assets/img/control/index';
import styles from './index.less';
import FormComponents from '@/pages/Sugar/candy/formComponents';
import zhCN from 'antd/es/locale/zh_CN';
import type { PropsWithChildren } from 'react';
import { queryListAssetPercentage, classAttribute } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts.js';
import message from '#/components/Message/index';
import DrawerHeader from '#/components/DrawerHeader/index';
import { attributeLayout, onDynamicParameters, onfixedData } from './helper';

interface LedgerProps {
  onOk?: Function;
  isShow?: boolean;
  // column: any[];
  span?: number;
  initialValue: object;
  staticParams: Record<string, any>;
  assetnum: string;
}
interface LedgerModalProps {
  onPress: Function;
}

const LedgerDrawer: React.FC<LedgerProps & LedgerModalProps> = (
  props: PropsWithChildren<LedgerProps & LedgerModalProps>,
) => {
  const { onPress } = props;
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialValue, setInitialValue] = useState({});
  const [column, setColumn] = useState<any[]>([]);
  const formRef = useRef();
  useEffect(() => {
    setVisible(true);
    feachData();
  }, []);
  const onClose = () => {
    setVisible(false);
    onPress({ index: 0 });
  };
  const feachData = async () => {
    setLoading(true);
    let res: any = await onPercentage();
    if (res?.statusCode != HttpCode.SUCCESS) {
      setLoading(false);
      return message.error(res?.message ?? '请求失败');
    }
    const dataList = res?.dataList?.[0] ?? {};
    res = await _onclassAttribute({ classNum: dataList.thirdclass, id: dataList.id });
    try {
      if (res?.statusCode != HttpCode.SUCCESS) return message.error(res?.message ?? '请求失败');
      const columns: any[] = attributeLayout(res?.data ?? []);
      setColumn(columns);
    } finally {
      setLoading(false);
      const fixedData = onfixedData(dataList);
      const dynamicData = onDynamicParameters(dataList?.data ?? {}, res?.data ?? []);
      setInitialValue({ ...fixedData, ...dynamicData });
    }
  };
  const onPercentage = async () => {
    return new Promise(async (resolve) => {
      const params = {
        assetNums: ['E0105003341'],
        // assetNums: [props.assetnum],
      };
      return resolve(await queryListAssetPercentage(params));
    });
  };

  const _onclassAttribute = async (params) => {
    return new Promise(async (resolve) => {
      return resolve(await classAttribute(params));
    });
  };

  const titleDrawer = () => {
    return <DrawerHeader menuList={['EAM', '可视化设备台账', '查看设备']} />;
  };
  return (
    <Drawer
      title={titleDrawer()}
      placement={'right'}
      destroyOnClose={true}
      // closable={false}
      onClose={onClose}
      visible={visible}
      width={'1000px'}
    >
      <Spin spinning={loading}>
        <div className={styles.container}>
          <ConfigProvider locale={zhCN}>
            <FormComponents
              ref={formRef}
              column={column}
              span={24}
              formData={initialValue}
              staticParams={props.staticParams}
              // formContext={'edit'}
              formContext={'preview'}
            />
          </ConfigProvider>
        </div>
      </Spin>
    </Drawer>
  );
};

class LedgerModal {
  __key__ = '';
  show = (params) => {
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
