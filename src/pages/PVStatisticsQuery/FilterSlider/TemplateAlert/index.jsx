import TRNotification from '#/utils/notification';
import React from 'react';
import { Modal, Form, Input } from 'antd';
import defaultCloseIcon from '@/assets/img/control/close.png';
import saveTemplateModalTitleIcon from '@/assets/img/pVStatisticsQuery/saveTemplateModalTitleIcon.png';
import assetHeader from '@/assets/img/crystalBall/assetHeader.png';
import styles from './index.less';
import { useTRState, useStaticState } from '#/utils/trHooks';

function TemplateComponent({ type, onClose }) {
  const [form] = Form.useForm();
  const staticState = useStaticState({
    SAVE: {
      title: '保存模板',
      icon: saveTemplateModalTitleIcon,
      width: 500,
    },
    USE: {
      title: '使用模板',
      icon: assetHeader,
      width: 360,
    },
  });
  const [state, setState] = useTRState({
    visible: false,
  });
  React.useEffect(() => {
    setState({ visible: true });
  }, []);
  const currentItem = staticState[type] ?? {};
  const handleSubmit = async () => {
    if (type === 'SAVE') {
      let res = await form.validateFields();
    }
  };
  const handleCancel = () => {
    setState({ visible: false });
    onClose();
  };
  return (
    <Modal
      wrapClassName={styles.wrapper}
      title={
        <div className={styles.icon_title}>
          <img src={currentItem.icon} />
          <span>{currentItem.title}</span>
        </div>
      }
      visible={state.visible}
      width={currentItem.width}
      onCancel={handleCancel}
      onOk={handleSubmit}
      maskClosable={false}
      closeIcon={<img className={styles.close_icon} src={defaultCloseIcon} />}
      centered
    >
      {type === 'SAVE' ? (
        <Form form={form} layout={'vertical'}>
          <Form.Item
            name={'useName'}
            label={'模板名称'}
            rules={[{ required: true, message: '请输入模板名称' }]}
          >
            <Input maxLength={15} placeholder={'请输入不超过15个字符'} />
          </Form.Item>
        </Form>
      ) : null}
    </Modal>
  );
}

class Index {
  __key__ = '';
  show = (params) => {
    if (this.__key__ !== '') {
      return;
    }
    this.__key__ = String(Date.now());
    return new window.Promise((resolve) => {
      TRNotification.add({
        key: this.__key__,
        content: (
          <TemplateComponent
            {...params}
            onClose={(obj) => {
              this.dismiss();
              resolve(obj ?? { index: 0 });
            }}
          />
        ),
        dismiss: this.dismiss,
      });
    });
  };
  dismiss = () => {
    TRNotification.remove(this.__key__);
    this.__key__ = '';
  };
}

const templateAlert = new Index();
export default templateAlert;
