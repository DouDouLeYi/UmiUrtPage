import { Input } from 'antd';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import _ from 'lodash';
import message from '#/components/Message/index';

interface ImodalData {
  index: 0 | 1; // modal状态返回标识
  data: any; // modal状态返回数据
}

const TRInput = (props) => {
  const {
    otherAttribute = {},
    label,
    value,
    field,
    otherParams = {},
    modalId = '',
    onChange,
  } = props;
  const onShowModal = () => {
    switch (otherParams?.onClickType) {
      case 'selectLocation':
        _onSelectLocation();
        break;
      case 'selectSubDevices':
        _onSelectSubDevices();
        break;
      default:
        break;
    }
  };
  const _onSelectSubDevices = async () => {
    const initialValue = {
      ...(otherParams?.modalProps?.modal?.initialValue ?? {}),
      ...(_.pickBy(props.form.getFieldsValue()[modalId][field.name]) ?? {}),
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
    const obj = props.form.getFieldsValue()[modalId] ?? {};
    obj[field.name] = {
      ...obj[field.name],
      ...(res?.data ?? {}),
    };
    props?.form?.setFieldsValue({ [modalId]: _.cloneDeep(obj) });
  };
  const _onSelectLocation = async () => {
    const initialValue = {
      ...(otherParams?.modalProps?.modal?.initialValue ?? {}),
      ...(_.pickBy(props.form.getFieldsValue()[modalId][field.name]) ?? {}),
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
    const obj = props.form.getFieldsValue()[modalId] ?? {};
    obj[field.name] = {
      ...obj[field.name],
      ...(res?.data ?? {}),
    };
    props?.form?.setFieldsValue({ [modalId]: obj });
  };
  const _handleChange = (e) => {
    const value = e.target.value;
    onChange?.(value);
    if (!_.isEmpty(otherAttribute?.setFixedFields)) {
      const isUpdate = props.form.getFieldsValue()[modalId]?.isUpdate ?? undefined;
      if (isUpdate === '1') return;
      props.form.setFields(
        otherAttribute?.setFixedFields?.reduce((pre, acc) => {
          return [
            ...pre,
            {
              name: [modalId, field.key, acc.id],
              value: acc?.value ?? '',
            },
          ];
        }, []),
      );
    }
  };
  return (
    <Input
      onClick={onShowModal}
      placeholder={`请输入${label}`}
      {...otherAttribute}
      value={value}
      onChange={_handleChange}
    />
  );
};
export default TRInput;
