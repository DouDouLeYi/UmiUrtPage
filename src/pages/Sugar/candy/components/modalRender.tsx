import type { PropsWithChildren } from 'react';
import React, { useState, useEffect, useRef } from 'react';
import TRNotification from '#/utils/notification';
import { Modal } from 'antd';
import styles from './index.less';
import alert from '#/components/Alert';
import FormComponents from '@/pages/Sugar/candy/formComponents';

const { NODE_ENV } = process.env;

interface ModalRenderProps {
  column: any[];
  onPress?: (params: any) => void;
}

function ModalRender(props: PropsWithChildren<ModalRenderProps>) {
  const [visible, setVisible] = useState(false);
  const [formData, setFormData] = useState({});
  const formRef = useRef<HTMLElement>();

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
      props.onPress && props.onPress({ index: 0 });
    }
  };
  const onOk = async () => {
    const formValues = await formRef?.current?.getFormData();
    console.log(formValues);

    console.log(JSON.stringify(Object.assign(formData, formValues)));
    setVisible(false);
    props.onPress && props.onPress({ index: 1, data: {} });
  };

  const onChangeFormData = (newData) => {
    const newFormData = Object.assign(formData, newData);
    console.log(newFormData);
  };

  return (
    <Modal
      title={'属性配置'}
      className={styles.tr_modal}
      width={600}
      centered={true}
      maskClosable={false}
      visible={visible}
      onCancel={onCancel}
      onOk={onOk}
      okText="确定"
      cancelText="取消"
    >
      <div className={styles.container_render}>
        <FormComponents
          column={props.column}
          formContext={'edit'}
          onChangeFormData={onChangeFormData}
          formData={formData}
          ref={formRef}
        />
      </div>
    </Modal>
  );
}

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
          <ModalRender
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
