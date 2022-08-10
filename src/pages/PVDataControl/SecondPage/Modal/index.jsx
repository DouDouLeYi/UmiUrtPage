import React from 'react';
import styles from './index.less';
import { ImageRes } from '@/assets/img/PVDataControl/index';
import { PANEL_FOOTER_BTN_COM_ENUM } from '@/pages/PVDataControl/helper';
import { Button } from 'antd';
import hocModal from '@/components/ModalHoc';

const comaaa = () => {
  return <div>1111</div>;
};

const ModalHeader = (props = {}) => {
  const { title = '', handleCancel } = props;
  return (
    <div className={styles.modalheader}>
      <div className={styles.modalheader_title}>
        <img className={styles.mht_icon} onClick={() => handleCancel()} src={ImageRes.programme} />
        <span>{title}</span>
      </div>
      <img
        className={styles.modalheader_close}
        onClick={() => handleCancel()}
        src={ImageRes.close}
      />
    </div>
  );
};

const ModalFooter = (props = {}) => {
  const { onOk, handleCancel } = props;
  return (
    <div className={styles.modalfooter}>
      <Button onClick={() => handleCancel()}>取消</Button>
      <Button type={'primary'} onClick={() => onOk()}>
        确认
      </Button>
    </div>
  );
};

const ModalC = (props = {}) => {
  const { modalCode = '', menuCode = '', handleCancel } = props;
  // console.log(props)

  // {modalCode === PANEL_FOOTER_BTN_COM_ENUM.Restoration.code ? 1 : null}
  // {modalCode === PANEL_FOOTER_BTN_COM_ENUM.Start.code ? 2 : null}
  // {modalCode === PANEL_FOOTER_BTN_COM_ENUM.Stop.code ? 3 : null}
  // {modalCode === PANEL_FOOTER_BTN_COM_ENUM.Astrict.code ? 4 : null}

  const onOk = () => {
    handleCancel();
    hocModal.show(
      {
        backgroundC: 'rgba(22, 26, 29, 0.1)',
        backdropFilterC: '',
        isShowHeader: 0,
        menuCode,
        modalCode,
      },
      comaaa,
    );
  };

  return (
    <div className={styles.modal}>
      <ModalHeader title={'用户信息确认'} {...props} />
      <div className={styles.modal_main}>
        <div className={styles.modal_main_user}>1</div>
        <div className={styles.modal_main_password}>2</div>
      </div>
      <ModalFooter onOk={onOk} {...props} />
    </div>
  );
};

export default ModalC;
