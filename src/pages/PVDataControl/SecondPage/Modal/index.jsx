import React, { useEffect } from 'react';
import styles from './index.less';
import { ImageRes } from '@/assets/img/PVDataControl/index';
import { MENUCODE_ENUM } from '@/pages/PVDataControl/helper';
import { Button, Input } from 'antd';
import { formModal, alertModalContainer } from '@/pages/PVDataControl/SecondPage/Modal/helper';
import { useTRState } from '#/utils/trHooks';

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
  const { onOk, onSubmit, handleCancel, modalCode = '', parentModalCode = '' } = props;
  return (
    <div className={styles.modalfooter}>
      <Button onClick={() => handleCancel()}>取消</Button>
      {alertModalContainer[modalCode].isSubmitBtn ? (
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
    userInfo = {},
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
              {formObj[l.dataKey] || userInfo[l.dataKey] || '-'}
            </div>
          ) : null}
          {l?.type === 'input' ? (
            <Input
              type={l.name}
              placeholder={formObj[`${l.dataKey}placeholder`] || l.placeholder}
              value={formObj[l.dataKey]}
              onChange={(e) => onChange({ [l.dataKey]: e.target.value })}
              maxLength={l.maxLength || undefined}
              className={`${styles.from_input} ${
                formObj[`${l.dataKey}status`] === 'error' ? styles.form_input_error : ''
              }`}
            />
          ) : null}
        </div>
      );
    });
  };

  return (
    <div className={styles.modal_main}>
      {alertModalContainer[modalCode].isShowTip ? (
        <div className={styles.modal_main_tips}>
          本次共对<span>{selectData?.length}台</span>
          {MENUCODE_ENUM[menuCode] || ''}进行
          <span>{alertModalContainer[defaultModalCode]?.name || ''}</span>操作
        </div>
      ) : null}
      {renderForm()}
    </div>
  );
};

const ModalC = (props = {}) => {
  const { modalCode = '', menuCode = '', handleCancel, selectData = [], currentUser = {} } = props;
  const [state, setState] = useTRState({
    formObj: {
      username: currentUser?.name || '',
    },
    userInfo: {},
    modalCode,
    parentModalCode: '',
  });

  const onOk = () => {
    handleCancel();
  };

  const filterListForEach = async (filterList = [], type) => {
    let newFormObj = _.cloneDeep(state.formObj),
      newModalCode = state.modalCode,
      newParentModalCode = state.parentModalCode,
      fetchList = [];
    filterList?.forEach((t) => {
      if (t.type === 'input' && t.isInspect) {
        fetchList.push(t.rulesInspectFun(newFormObj[t.dataKey], state.userInfo[t.dataKey]));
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
      newModalCode = alertModalContainer[type].nextModalCode;
      newParentModalCode = type;
    }
    return {
      newFormObj,
      newModalCode,
      newParentModalCode,
    };
  };

  const onSubmit = async (type = '', parentType = '') => {
    if (alertModalContainer[type]) {
      let obj = {};
      const filterList = alertModalContainer[parentType]?.submitFormData?.length
        ? formModal[type]?.filter((f) =>
            alertModalContainer[parentType]?.submitFormData?.includes(f.dataKey),
          )
        : formModal[type];
      obj = await filterListForEach(filterList, type);
      if (!filterList?.length) {
        obj.newModalCode = alertModalContainer[type].nextModalCode;
        obj.newParentModalCode = type;
      }
      setState({
        formObj: obj?.newFormObj || {},
        modalCode: obj?.newModalCode || '',
        parentModalCode: obj?.newParentModalCode || '',
      });
    }
  };

  // 请求用户信息
  const onFetch = async () => {};

  const onChange = (obj = {}) => {
    setState({
      formObj: { ...state.formObj, ...obj },
    });
  };

  useEffect(() => {
    onFetch();
  }, []);

  return (
    <div className={styles.modal}>
      <ModalHeader title={alertModalContainer[state.modalCode].title} {...props} />
      {alertModalContainer[state.modalCode]?.getComFun({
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
