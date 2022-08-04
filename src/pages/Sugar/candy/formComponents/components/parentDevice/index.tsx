/*
 * @Description: 父级组件
 * @Autor: zhangzhihao
 * @Date: 2022-07-28 10:06:31
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-08-03 15:07:58
 */
import type { PropsWithChildren } from 'react';
import { useState, useEffect, useRef } from 'react';
import TRNotification from '#/utils/notification';
import { Modal, ConfigProvider } from 'antd';
import styles from './index.less';
import alert from '#/components/Alert';
import primitives_modelTtile from '@/assets/img/Sugar/primitives_modelTtile.svg';
import _ from 'lodash';
import TrTree from './trTree';
import TrTable from './trTable';
import zhCN from 'antd/es/locale/zh_CN';

const { NODE_ENV } = process.env;
interface ModalRenderProps {
  assetnum: string;
  udbelong: string;
  onPress?: (params: any) => void;
}

const ParentDevice = (props: PropsWithChildren<ModalRenderProps>) => {
  const [visible, setVisible] = useState(false);
  const TrTableRef = useRef<any>(null);
  useEffect(() => {
    setVisible(true);
  }, []);

  const onCancel = async () => {
    const res =
      NODE_ENV === 'development'
        ? { index: 1 }
        : await alert.show('当前工作将不被保存，继续执行此操作？');
    if (res?.index === 1) {
      setVisible(false);
      props?.onPress?.({ index: 0 });
    }
  };
  const onOk = async () => {
    setVisible(false);
    props?.onPress?.({ index: 1, data: { selectedRows: TrTableRef?.current?.selectedRows } });
  };
  const titleNode = () => {
    return (
      <div className={styles.modal_title}>
        <img src={primitives_modelTtile} className={'modal_title_img'} />
        <span className={'modal_title_name'}>父级设备</span>
      </div>
    );
  };

  const _onTreeChange = (info) => {
    TrTableRef?.current?.fetchData?.(info);
  };

  return (
    <Modal
      title={titleNode()}
      wrapClassName={styles.tr_modal}
      width={900}
      centered={true}
      maskClosable={false}
      visible={visible}
      onCancel={onCancel}
      onOk={onOk}
      okText="确定"
      cancelText="取消"
      destroyOnClose={true}
    >
      <div className={styles.parentDevice}>
        <ConfigProvider locale={zhCN}>
          <TrTree {...props} _onTreeChange={_onTreeChange} />
          <TrTable {...props} ref={TrTableRef} />
        </ConfigProvider>
      </div>
    </Modal>
  );
};

class ModalRenderClass {
  __key__ = '';
  show = (params: ModalRenderProps) => {
    if (this.__key__ !== '') {
      return;
    }
    this.__key__ = String(Date.now());
    return new Promise((resolve) => {
      TRNotification.add({
        key: this.__key__,
        content: (
          <ParentDevice
            {...params}
            onPress={(data: object) => {
              resolve(data);
              this.__key__ = '';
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

const modalRender = new ModalRenderClass();
export default modalRender;
