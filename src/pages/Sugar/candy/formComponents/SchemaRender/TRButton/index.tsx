import type { Iprops } from '../../helper';
import { Button } from 'antd';
import emitter from '#/utils/events.js';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import _ from 'lodash';
import { config } from '@/pages/Sugar/helper';
import { HttpCode } from '#/utils/contacts';
import pLoading from '#/components/PLoading';
import { queryListAssetPercentageByDeptNum } from '@/services/sugar';
import message from '#/components/Message';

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

    initialValue.subDevice.forEach((v) => {
      v.deviceType_desc =
        onAssetList(config?.tianrunObj?.assetList ?? [], v?.deviceType ?? '')?.title ?? '';
      v.assSub = '关联子设备';
    });
    // const params = {
    //   currentPage: 1,
    //   deptNum: [config.globalStaticData.deptNum],
    //   // keyWord: '',
    //   size: 9999,
    // };
    // pLoading.show('请求中...');
    // let res: any = await queryListAssetPercentageByDeptNum(params);
    // pLoading.dismiss();
    // if (res?.statusCode !== HttpCode.SUCCESS) {
    //   return message.error(res?.message ?? '请求错误');
    // }
    // initialValue.subDevice = [...(res?.data ?? [])].map((v) => {
    //   return {
    //     ...v,
    //     isLedger: true,
    //     assSub: '关联子设备',
    //     onEdit: '编辑',
    //   };
    // });
    // console.log(initialValue);
    // const res: any = await modalRender.show({
    //   ...otherParams.modalProps.modal,
    //   initialValue,
    // });
    // console.log(res);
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
