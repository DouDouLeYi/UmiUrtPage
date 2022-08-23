import type { Iprops } from '../../helper';
import { Button } from 'antd';
import emitter from '#/utils/events.js';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import _ from 'lodash';

export const ButtonComp = (props) => {
  const { form, id = '', value, field, otherParams = {}, modalId = '' } = props;
  const valueStr = form?.getFieldValue(id) ?? '';
  const handleOK = () => {
    if (props.otherAttribute.callBackOk) {
      emitter.emit('callBackOk', props.penData, props.emitId);
    }
    switch (otherParams?.onClickType) {
      case 'selectLocation':
        _onSelectLocation();
        break;
      case 'assSubDevices':
        _onAssSubDevices();
        break;
      default:
        break;
    }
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

  const _onAssSubDevices = async () => {
    const initialValue = {
      ...(otherParams?.modalProps?.modal?.initialValue ?? {}),
      ...(_.pickBy(props.form.getFieldsValue()[modalId][field.name]) ?? {}),
    };
    // console.log(initialValue);
    const res: any = await modalRender.show({
      ...otherParams.modalProps.modal,
      initialValue,
    });
    // console.log(res);
  };

  return (
    <Button size="small" onClick={handleOK}>
      {valueStr || value}
    </Button>
  );
};

// form 表单包裹组件
const TRButton = (props: Iprops) => {
  return <ButtonComp {...props} />;
};

export default TRButton;
