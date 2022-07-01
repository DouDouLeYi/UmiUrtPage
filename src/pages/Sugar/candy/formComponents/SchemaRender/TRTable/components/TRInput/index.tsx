import { Input } from 'antd';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { useEffect } from 'react';
import _ from 'lodash';

interface ImodalData {
  index: 0 | 1; // modal状态返回标识
  data: any; // modal状态返回数据
}

const TRInput = (props) => {
  const { otherAttribute = {}, label, value, field, otherParams = {}, modalId = '' } = props;
  useEffect(() => {}, []);
  const onShowModal = () => {
    switch (otherParams?.onClickType) {
      case 'selectTagName':
      case 'selectDeviceId':
        _onSelectTagName();
        break;
      default:
        break;
    }
  };
  const _onSelectTagName = async () => {
    const initialValue = {
      ...(otherParams?.modalProps?.modal?.initialValue ?? {}),
      ...(_.pickBy(props.form.getFieldsValue()[modalId][field.name]) ?? {}),
    };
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
  return (
    <Input onClick={onShowModal} placeholder={`请输入${label}`} {...otherAttribute} value={value} />
  );
};
export default TRInput;
