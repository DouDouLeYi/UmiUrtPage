import _ from 'lodash';
import styles from './index.less';
import classnames from 'classnames';
import emitter from '#/utils/events.js';
import LedgerDrawer from '@/pages/Sugar/candy/components/ledgerDrawer';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { config } from '@/pages/Sugar/helper';

const TRButton = (props) => {
  // const [value, setValue] = useState(null);
  const { label, otherAttribute = {}, rightIcon, form, field, modalId } = props;
  const onShowModal = () => {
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
    const res: any = await modalRender.show({
      ...otherParams.modalProps.modal,
      initialValue,
    });
    if (res.index === 0) return;
    const obj = props.form.getFieldsValue()[modalId] ?? {};
    obj[field.name] = {
      ...obj[field.name],
      ...(res?.data ?? {}),
    };
    props?.form?.setFieldsValue({ [modalId]: obj });
  };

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

  const onLedgerDrawer = async (result) => {
    const data = form.getFieldsValue()[modalId][field.name] ?? {};
    const res: any = await LedgerDrawer.show({
      ...data,
      isLedger: true,
      formContext: result?.formContext ?? 'preview',
    });
    if (res.index === 0) return;
    emitter.emit('serachParts', result?.emitId ?? '', '', false);
  };
  const value = form.getFieldsValue()[modalId][field.name]?.[otherAttribute?.id] ?? null;
  return (
    <a
      onClick={onShowModal}
      {...otherAttribute}
      className={rightIcon ? classnames(styles.a_right_parting, styles.a_button) : styles.a_button}
      style={otherAttribute?.styles ?? {}}
    >
      {value ?? label}
    </a>
  );
};
export default TRButton;
