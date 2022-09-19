import { Input } from 'antd';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { selectParentModel } from '@/pages/Sugar/candy/core/config/dragUnit';
import _ from 'lodash';
import { config } from '@/pages/Sugar/helper';
import { deepClone, s8 } from '@topology/core';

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
      case 'selectParent':
        _onselectParent();
        break;
      default:
        break;
    }
  };
  /**
   * @description: 选择父级组件
   * @return {*}
   */
  const _onselectParent = async () => {
    const pens = config.getTopology()?.data()?.pens || [];
    // const activePen = config.getTopology()?.store?.active || [];
    // const activePenIds = activePen.map((pen) => pen.id);
    // const filterPens = pens.filter((pen) => {
    //   return !activePenIds.includes(pen.id);
    // });
    // const deepPens: any = deepClone(filterPens)?.filter((pen: any) => pen?.isUnit ?? false);
    // const pids = deepPens?.reduce((pre, pen) => {
    //   if (pen?.data?.pid) {
    //     pre.push(pen.data.pid);
    //   }
    //   return pre;
    // }, []);
    // const clonePens: any = deepPens?.filter((pen) => !pids.includes(pen?.data?.sid));

    const initialValue = {
      ...(_.pickBy(props.form.getFieldsValue()[modalId][field.name]) ?? {}),
    };
    const res: any = await modalRender.show({
      ...(selectParentModel(pens) ?? {}),
      initialValue,
    });
    if (res.index === 0) return;
    const obj = props.form.getFieldsValue()[modalId] ?? {};
    obj[field.name] = {
      ...obj[field.name],
      ...{
        pDeviceName: res?.data?.data?.deviceName ?? undefined,
        pid: res?.data?.data?.sid ?? undefined,
      },
    };
    props?.form?.setFieldsValue({ [modalId]: _.cloneDeep(obj) });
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
    const { readonly = false, resetFields = [] } = otherAttribute;
    if (value && e.type !== 'change' && !_.isEmpty(resetFields)) {
      const obj = props.form.getFieldsValue()[modalId] ?? {};
      obj[field.name] = {
        ...obj[field.name],
        ...resetFields.reduce((p, a) => {
          return { ...p, [a]: undefined };
        }, {}),
      };
      props?.form?.setFieldsValue({ [modalId]: _.cloneDeep(obj) });
      return;
    }
    if (!readonly) onChange?.(e.target.value);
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
