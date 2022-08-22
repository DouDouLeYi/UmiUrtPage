import React, { useEffect } from 'react';
import styles from './index.less';
import { ImageRes } from '@/assets/img/PVDataControl/index';
import { MENUCODE_ENUM } from '@/pages/PVDataControl/helper';
import { Button, Input, InputNumber, message } from 'antd';
import { formModal, alertModalContainer } from '@/pages/PVDataControl/SecondPage/Modal/helper';
import { useTRState } from '#/utils/trHooks';
import { assetCoctrol } from '@/services/PVDataControl';
import { HttpCode } from '#/utils/contacts';

const ModalHeader = (props = {}) => {
  const { title = '', handleCancel } = props;
  return (
    <div className={styles.modalheader}>
      <div className={styles.modalheader_title}>
        <img className={styles.mht_icon} src={ImageRes.programme} />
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
  const {
    onOk,
    onSubmit,
    handleCancel,
    modalCode = '',
    parentModalCode = '',
    menuCode = '',
  } = props;
  const alertModalData = alertModalContainer(menuCode);
  return (
    <div className={styles.modalfooter}>
      <Button onClick={() => handleCancel()}>取消</Button>
      {alertModalData[modalCode].isSubmitBtn ? (
        <Button
          type={'primary'}
          htmlType="submit"
          onClick={() => onSubmit(modalCode, parentModalCode)}
        >
          提交
        </Button>
      ) : (
        <Button type={'primary'} htmlType="submit" onClick={() => onOk()}>
          确认
        </Button>
      )}
    </div>
  );
};

// 用户信息确认
export const ModalCon = (props = {}) => {
  const {
    formObj = {},
    onChange,
    modalCode = '',
    menuCode = '',
    defaultModalCode = '',
    selectData = [],
  } = props;

  const renderForm = () => {
    return formModal[modalCode]?.map((l) => {
      if (l?.showFormList?.length && !l?.showFormList?.includes(defaultModalCode)) return null;
      return (
        <div className={styles.modal_main_slide} key={l.dataKey}>
          <div className={styles.mms_label}>{l.label}</div>
          {l?.type === 'text' ? (
            <div className={styles.form_text}>
              {typeof formObj[l.dataKey] === 'undefined' ? '-' : String(formObj[l.dataKey]) || '-'}
            </div>
          ) : null}
          {l?.type === 'input' ? (
            l.name === 'number' ? (
              <InputNumber
                placeholder={formObj[`${l.dataKey}placeholder`] || l.placeholder}
                value={formObj[l.dataKey]}
                onChange={(e) => {
                  if (e < 0) {
                    onChange({ [l.dataKey]: 0 });
                    return;
                  }
                  onChange({ [l.dataKey]: e });
                }}
                precision={l.precision || ''}
                max={l.max || ''}
                min={l.min || ''}
                className={`${styles.from_input} ${
                  formObj[`${l.dataKey}status`] === 'error' ? styles.form_input_error : ''
                }`}
              />
            ) : (
              <Input
                type={l.name}
                placeholder={formObj[`${l.dataKey}placeholder`] || l.placeholder}
                value={formObj[l.dataKey]}
                onChange={(e) => onChange({ [l.dataKey]: e.target.value })}
                maxLength={l.maxLength || undefined}
                className={`${styles.from_input} ${
                  formObj[`${l.dataKey}status`] === 'error' ? styles.form_input_error : ''
                } ${styles[l?.dataKey]}`}
              />
            )
          ) : null}
        </div>
      );
    });
  };

  return (
    <div className={styles.modal_main}>
      {alertModalContainer(menuCode)[modalCode].isShowTip ? (
        <div className={styles.modal_main_tips}>
          本次{menuCode === 'BoosterStationControl' ? '' : '共'}对
          <span>
            {menuCode === 'BoosterStationControl' ? formObj?.ddbh || '' : `${selectData?.length}台`}
          </span>
          {menuCode === 'BoosterStationControl' ? '设备' : MENUCODE_ENUM[menuCode] || ''}进行
          <span>{alertModalContainer(menuCode)[defaultModalCode]?.name || ''}</span>操作
        </div>
      ) : null}
      {renderForm()}
    </div>
  );
};

const ModalC = (props = {}) => {
  const {
    modalCode = '',
    menuCode = '',
    handleCancel,
    selectData = [],
    currentUser = {},
    boosterBody = {},
  } = props;
  const [state, setState] = useTRState({
    formObj: {
      username: currentUser?.name || '',
    },
    modalCode,
    parentModalCode: '',
    onOkLoading: false,
    infoVerificationLoading: false,
  });

  const onOk = async () => {
    if (state.onOkLoading) return;
    setState({
      onOkLoading: true,
    });
    let params = {
      assetNums: boosterBody?.data?.assetnum
        ? [boosterBody?.data?.assetnum]
        : props.selectData || [],
      code: props.apiCode || boosterBody?.id || '',
      assetCode: state.formObj?.ddbh || '',
      label: boosterBody?.data?.tagName || '',
      reason: state.formObj?.desc || '',
      value: state.formObj?.xgl || '',
      menuCode,
    };
    let res = await assetCoctrol(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      handleCancel();
      message.warning('操作指令完成下发，请观察确认控制设备指令是否生效');
    } else {
      message.warning(res?.message || '指令下发失败');
      setState({
        onOkLoading: false,
      });
    }
  };

  const filterListForEach = async (filterList = [], type) => {
    let newFormObj = _.cloneDeep(state.formObj),
      newModalCode = state.modalCode,
      newParentModalCode = state.parentModalCode,
      fetchList = [];
    filterList?.forEach((t) => {
      if (t.type === 'input' && t.isInspect) {
        fetchList.push(t.rulesInspectFun(newFormObj[t.dataKey], { ...(boosterBody || {}) }));
      }
    });
    const resAll = await Promise.all(fetchList),
      successList = [];
    resAll?.forEach((r) => {
      if (r.status) successList.push(r.code);
      filterList?.forEach((t) => {
        if (t.dataKey === r.code) {
          newFormObj[`${t.dataKey}status`] = '';
          newFormObj[`${t.dataKey}placeholder`] = t.placeholder;
          if (!r.status) {
            newFormObj[`${t.dataKey}status`] = 'error';
            newFormObj[`${t.dataKey}placeholder`] = r.msg;
            newFormObj[t.dataKey] = '';
          }
        }
      });
    });
    if (successList?.length === resAll?.length) {
      newModalCode = alertModalContainer(menuCode)[type].nextModalCode;
      newParentModalCode = type;
    }
    return {
      newFormObj,
      newModalCode,
      newParentModalCode,
    };
  };

  const onSubmit = async (type = '', parentType = '') => {
    if (state.infoVerificationLoading) return;
    setState({
      infoVerificationLoading: true,
    });
    const alertModalData = alertModalContainer(menuCode);
    if (alertModalData[type]) {
      let obj = {};
      const filterList = alertModalData[parentType]?.submitFormData?.length
        ? formModal[type]?.filter((f) =>
            alertModalData[parentType]?.submitFormData?.includes(f.dataKey),
          )
        : formModal[type];
      obj = await filterListForEach(filterList, type);
      if (!filterList?.length) {
        obj.newModalCode = alertModalData[type].nextModalCode;
        obj.newParentModalCode = type;
      }
      setState({
        infoVerificationLoading: false,
      });
      setState({
        formObj: obj?.newFormObj || {},
        modalCode: obj?.newModalCode || '',
        parentModalCode: obj?.newParentModalCode || '',
      });
    }
  };

  const onChange = (obj = {}) => {
    setState({
      formObj: { ...state.formObj, ...obj },
    });
  };

  return (
    <div className={styles.modal}>
      <ModalHeader title={alertModalContainer(menuCode)[state.modalCode].title} {...props} />
      {alertModalContainer(menuCode)[state.modalCode]?.getComFun({
        ...state,
        onChange,
        modalCode: state.modalCode,
        menuCode,
        parentModalCode: state.parentModalCode,
        defaultModalCode: modalCode,
        selectData,
      })}
      <ModalFooter
        onOk={onOk}
        onSubmit={onSubmit}
        {...props}
        modalCode={state.modalCode}
        parentModalCode={state.parentModalCode}
      />
    </div>
  );
};

export default ModalC;
