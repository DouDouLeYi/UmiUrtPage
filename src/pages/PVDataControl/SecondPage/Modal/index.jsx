import React from 'react';
import styles from './index.less';
import { ImageRes } from '@/assets/img/PVDataControl/index';
import { PANEL_FOOTER_BTN_COM_ENUM } from '@/pages/PVDataControl/helper';
import { Button, Input } from 'antd';
import hocModal from '@/components/ModalHoc';
import { formModal } from '@/pages/PVDataControl/SecondPage/Modal/helper';
import { useTRState } from '#/utils/trHooks';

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
  const { onOk, onSubmit, handleCancel, modalCode } = props;
  return (
    <div className={styles.modalfooter}>
      <Button onClick={() => handleCancel()}>取消</Button>
      <Button type={'primary'} htmlType="submit" onClick={() => onOk()}>
        确认
      </Button>
      <Button type={'primary'} htmlType="submit" onClick={() => onSubmit(modalCode)}>
        提交
      </Button>
    </div>
  );
};

const ModalC = (props = {}) => {
  const { modalCode = '', menuCode = '', handleCancel } = props;
  const [state, setState] = useTRState({
    formObj: {
      password: '',
      placeholder: '',
      status: '',
    },
  });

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

  const onSubmit = (type = '') => {
    if (PANEL_FOOTER_BTN_COM_ENUM[type]) {
      let newFormObj = _.cloneDeep(state.formObj);
      if (!state.formObj.password) {
        newFormObj.status = 'error';
        newFormObj.placeholder = '请输入密码';
      } else if (state.formObj.password !== '1111') {
        // TODO
        newFormObj.status = 'error';
        newFormObj.password = '';
        newFormObj.placeholder = '密码输入错误，请重新输入';
      }
      setState({
        formObj: newFormObj,
      });
    }
  };

  // console.log(state.formObj)
  return (
    <div className={styles.modal}>
      <ModalHeader title={'用户信息确认'} {...props} />
      <div className={styles.modal_main}>
        {formModal.defaultForm?.map((d) => {
          return (
            <div className={styles.modal_main_slide} key={d.name}>
              <div className={styles.mms_label}>{d.label}</div>
              {d?.type === 'text' ? <div className={styles.form_text}>1</div> : null}
              {d?.type === 'input' ? (
                <Input
                  className={`${styles.from_input} ${
                    state.formObj.status === 'error' ? styles.form_input_error : ''
                  }`}
                  type={d.name}
                  placeholder={state.formObj.placeholder || d.placeholder}
                  value={state.formObj.password}
                  onChange={(e) => setState({ formObj: { password: e.target.value } })}
                />
              ) : null}
            </div>
          );
        })}
      </div>
      <ModalFooter onOk={onOk} onSubmit={onSubmit} {...props} />
    </div>
  );
};

export default ModalC;
