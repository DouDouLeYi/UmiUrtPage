import type { PropsWithChildren } from 'react';
import React, { useState, useEffect, useRef } from 'react';
import TRNotification from '#/utils/notification';
import { Modal, ConfigProvider, Button } from 'antd';
import styles from './index.less';
import alert from '#/components/Alert';
import FormComponents from '@/pages/Sugar/candy/formComponents';
import emitter from '#/utils/events.js';
import zhCN from 'antd/es/locale/zh_CN';
import primitives_modelTtile from '@/assets/img/Sugar/primitives_modelTtile.svg';
import message from '#/components/Message';
import _ from 'lodash';

const { NODE_ENV } = process.env;

interface ModalRenderProps {
  column: any[];
  span?: number;
  initialValue: object;
  staticParams: Record<string, any>;
  onPress?: (params: any) => void;
  modalWidth?: number | string;
  otherParams?: Record<string, any>;
  callBackFn?: Function;
  __key__?: string;
}
function ModalRender(props: PropsWithChildren<ModalRenderProps>) {
  const formRef = useRef();
  const [visible, setVisible] = useState(false);
  const [isFooter, setIsFooter] = useState(true);
  const [okButtonProps, setOkButtonProps] = useState({});
  // const [cancelButtonProps, setCancelButtonProps] = useState({});
  useEffect(() => {
    setVisible(true);
    setIsFooter(props?.staticParams?.isFooter ?? true);
  }, []);
  useEffect(() => {
    emitter.addListener('setOkButtonProps', hanldeOkButtonProps);
    emitter.addListener('callBackOk', handleCallBackOk);
    emitter.addListener('onCancelModalRender', onCancelModalRender);
    return () => {
      emitter.removeListener('setOkButtonProps', hanldeOkButtonProps);
      emitter.removeListener('callBackOk', hanldeOkButtonProps);
      emitter.removeListener('onCancelModalRender', onCancelModalRender);
    };
  }, []);
  const hanldeOkButtonProps = (obj: React.SetStateAction<{}>, emitId: any) => {
    if (props?.staticParams?.emitId === emitId) {
      setOkButtonProps({ ...okButtonProps, ...obj });
    }
  };
  const handleCallBackOk = (data, emitId) => {
    if (props?.staticParams?.callBackOk && props?.staticParams?.emitId === emitId) {
      setVisible(false);
      props.onPress && props.onPress({ index: 1, data });
    }
  };
  const onCancelModalRender = (key) => {
    onCancel(true, key);
  };
  const onCancel = async (isCloseDirectly = false, key = '') => {
    if (isCloseDirectly) {
      if (key) {
        if (key === props.__key__) {
          setVisible(false);
          props.onPress && props.onPress({ index: 0 });
        }
      } else {
        setVisible(false);
        props.onPress && props.onPress({ index: 0 });
      }
      emitter.emit('tRCanvasResetScale');
    } else {
      const res =
        NODE_ENV === 'development'
          ? { index: 1 }
          : await alert.show('当前工作将不被保存，继续执行此操作？');
      if (res?.index === 1) {
        emitter.emit('tRCanvasResetScale');
        setVisible(false);
        props.onPress && props.onPress({ index: 0 });
      }
    }
  };
  const onOk = async () => {
    emitter.emit('tRCanvasResetScale');
    // @ts-ignore
    const { validate, getFormData, getOtherFormData } = formRef.current;
    try {
      const res = await validate();
      if (res.errorFields) return;
    } catch (error) {
      if (props.otherParams?.errorMessage) {
        return message.error(props.otherParams?.errorMessage ?? '请完善信息');
      }
      throw error;
    }
    if (props?.callBackFn) {
      props.callBackFn({
        data: getFormData(),
        other: getOtherFormData(),
        model: {
          ..._.omit(props, [
            'staticParams',
            'otherParams',
            'onPress',
            'initialValue',
            'column',
            'callBackFn',
          ]),
        },
      });
    } else {
      setVisible(false);
      props.onPress && props.onPress({ index: 1, data: getFormData(), other: getOtherFormData() });
    }
  };
  const titleNode = () => {
    const { title = '', isTitleNode = false } = props?.otherParams ?? {};
    return (
      <div className={styles.modal_title}>
        <img src={primitives_modelTtile} className={'modal_title_img'} />
        <span className={'modal_title_name'}>
          {isTitleNode ? title : (title && `属性配置：${title}`) || '属性配置'}
        </span>
      </div>
    );
  };
  return (
    <Modal
      title={titleNode()}
      className={styles.tr_modal}
      width={props?.staticParams?.modalWidth || 800}
      centered={true}
      maskClosable={false}
      visible={visible}
      onCancel={() => onCancel()}
      onOk={onOk}
      okText="确定"
      cancelText="取消"
      destroyOnClose={true}
      okButtonProps={okButtonProps}
      // cancelButtonProps={cancelButtonProps}
      footer={
        isFooter
          ? [
              <Button key="back" onClick={() => onCancel()}>
                取消
              </Button>,
              <Button key="submit" type="primary" onClick={onOk}>
                确定
              </Button>,
            ]
          : null
      }
    >
      <div className={styles.container_render}>
        <ConfigProvider locale={zhCN}>
          <FormComponents
            ref={formRef}
            column={props.column}
            span={props.span}
            formData={props.initialValue}
            staticParams={props.staticParams}
            formContext={'edit'}
          />
        </ConfigProvider>
      </div>
    </Modal>
  );
}

class ModalRenderClass {
  __key__ = '';
  show = (params: ModalRenderProps) => {
    this.__key__ = params?.__key__ ?? String(Date.now());
    return new Promise((resolve) => {
      TRNotification.add({
        key: this.__key__,
        content: (
          <ModalRender
            {...params}
            __key__={this.__key__}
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
