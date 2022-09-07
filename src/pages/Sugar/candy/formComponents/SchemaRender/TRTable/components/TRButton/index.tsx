import _ from 'lodash';
import styles from './index.less';
import classnames from 'classnames';
import emitter from '#/utils/events.js';
import LedgerDrawer from '@/pages/Sugar/candy/components/ledgerDrawer';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import message from '#/components/Message';

const TRButton = (props) => {
  let __key__ = '';
  const { label, otherAttribute = {}, isLast, form, field, modalId, isFirst } = props;
  const onShowModal = () => {
    if (otherAttribute?.isHavePermission) {
      return message.info(otherAttribute?.infoMessage ?? '请联系管理员获取权限');
    }
    switch (otherAttribute.type) {
      case 'ledger':
        onLedgerDrawer(otherAttribute);
        break;
      case 'dragUnit':
        onDragUnit(otherAttribute.otherParams);
        break;

      default:
        break;
    }
  };

  const onDragUnit = (otherParams) => {
    switch (otherParams?.onClickType) {
      case 'selectLocation':
        _onSelectLocation(otherParams);
        break;
      case 'assSubDevices':
        _onAssSubDevices(otherParams);
        break;
      case 'selectSubDevices':
        _onSelectSubDevices(otherParams);
        break;
      default:
        break;
    }
  };
  const _onSelectSubDevices = async (otherParams) => {
    const initialValue = {
      ...(otherParams?.modalProps?.modal?.initialValue ?? {}),
      ...(_.pickBy(form.getFieldsValue()[modalId][field.name]) ?? {}),
    };
    otherParams.modalProps.modal.column.forEach((v) => {
      if (v.id === 'subAssetnum') {
        v.otherAttribute.deviceType = initialValue?.deviceType ?? '';
      }
    });
    //@ts-ignore
    const res: ImodalData = await modalRender.show({
      ...otherParams.modalProps.modal,
      initialValue,
    });
    if (res.index === 0) return;
    const obj = form.getFieldsValue()[modalId] ?? {};
    obj[field.name] = {
      ...obj[field.name],
      ...(res?.data ?? {}),
    };
    form?.setFieldsValue({ [modalId]: _.cloneDeep(obj) });
  };
  const _onAssSubDevices = async (otherParams) => {
    const initialValue = {
      ...(otherParams?.modalProps?.modal?.initialValue ?? {}),
      ...(_.pickBy(props.form.getFieldsValue()[modalId][field.name]) ?? {}),
    };
    __key__ = String(Date.now());
    return modalRender.show({
      ...otherParams.modalProps.modal,
      initialValue,
      callBackFn: onAssSuCallBack,
      __key__: __key__,
    });
  };
  const onAssSuCallBack = (modelProps) => {
    // if (isArrRepeat(modelProps?.data?.subDevice ?? [])) {
    //   return message.error('位置编码不能重复！');
    // }
    // if (res.index === 0) return;
    const obj = props.form.getFieldsValue()[modalId] ?? {};
    obj[field.name] = {
      ...obj[field.name],
      ...(modelProps?.data ?? {}),
    };

    props?.form?.setFieldsValue({ [modalId]: obj });
    emitter.emit('onCancelModalRender', __key__);
  };
  /**
   * @description: 判断数组对象是否有相同值
   * @param {*} arr
   * @return {*}
   */
  function isArrRepeat(arr) {
    const _arr = arr.map((v) => v.locationCode);
    let is_repeat = false;
    _arr.map((item, index) => {
      if (_arr.indexOf(item) != index) {
        is_repeat = true;
      }
    });
    return is_repeat;
  }
  const onAssetList = (list, value) => {
    for (const o of list || []) {
      if (o.value == value) return o;
      const o_ = onAssetList(o.children, value);
      if (o_) return o_;
    }
  };

  const _onSelectLocation = async (otherParams) => {
    const initialValue = {
      ...(otherParams?.modalProps?.modal?.initialValue ?? {}),
      ...(_.pickBy(form.getFieldsValue()[modalId][field.name]) ?? {}),
    };
    otherParams.modalProps.modal.column.forEach((v) => {
      if (v.id === 'assetnum') {
        v.otherAttribute.deviceType = initialValue?.deviceType ?? '';
      }
    });
    //@ts-ignore
    const res: ImodalData = await modalRender.show({
      ...otherParams.modalProps.modal,
      initialValue,
    });
    if (res.index === 0) return;
    const obj = form.getFieldsValue()[modalId] ?? {};
    obj[field.name] = {
      ...obj[field.name],
      ...(res?.data ?? {}),
    };
    form?.setFieldsValue({ [modalId]: obj });
  };

  /**
   * @description: 编辑、查看子设备台账信息
   * @param {*} result
   * @return {*}
   */
  const onLedgerDrawer = async (result) => {
    const data = form.getFieldsValue()[modalId][field.name] ?? {};
    const locations = form.getFieldsValue()[modalId]?.map((v) => v.location);
    const res: any = await LedgerDrawer.show({
      ...data,
      isLedger: true,
      formContext: result?.formContext ?? 'preview',
    });
    if (res.index === 0) return;
    locations[field.name] = res?.data?.location?.pop() ?? '';
    emitter.emit('serachParts', result?.emitId ?? '', '', false, locations);
  };
  let value: any = undefined;
  switch (otherAttribute?.valueType) {
    case 'subDevice':
      const leng =
        form
          .getFieldsValue()
          [modalId][field.name]?.[otherAttribute?.id]?.filter((v) => v.subAssetnum)?.length ?? 0;
      if (leng) {
        value = `关联${leng}个子级设备`;
      }
      break;
    default:
      value = form.getFieldsValue()[modalId][field.name]?.[otherAttribute?.id] ?? null;
      break;
  }
  return (
    <a
      onClick={onShowModal}
      {...otherAttribute}
      className={classnames(
        otherAttribute?.defaultClassName
          ? styles[otherAttribute?.defaultClassName]
          : styles.a_button,
        isFirst ? styles.a_button_first : styles.a_button_notFirst,
        isLast ? '' : styles.a_right_parting,
      )}
      style={
        value
          ? otherAttribute?.checkStyle ?? otherAttribute?.styles ?? {}
          : otherAttribute?.styles ?? {}
      }
    >
      {value ?? label}
    </a>
  );
};
export default TRButton;
