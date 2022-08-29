import type { Iprops } from '../../helper';
import { Button } from 'antd';
import emitter from '#/utils/events.js';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import _ from 'lodash';
import { config } from '@/pages/Sugar/helper';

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
      case 'selectSubDevices':
        _onSelectSubDevices();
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

    const initSubDevice = initialValue?.subDevice?.reduce((pre, acc) => {
      const num = Number(acc.number);
      if (!isNaN(num) && num) {
        const numberArr = {
          ..._.omit(acc, 'number'),
          // subDescription: acc?.subDescription ?? '关联子设备',
          deviceType_desc:
            onAssetList(config?.tianrunObj?.assetList ?? [], acc?.deviceType ?? '')?.title ?? '',
        };
        for (let i = 0; i < num; i++) {
          pre.push(numberArr);
        }
        return pre;
      }
      return [...pre, acc];
    }, []);
    initialValue.subDevice = initSubDevice ?? [];
    const res: any = await modalRender.show({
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
  const onAssetList = (list, value) => {
    for (const o of list || []) {
      if (o.value == value) return o;
      const o_ = onAssetList(o.children, value);
      if (o_) return o_;
    }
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
