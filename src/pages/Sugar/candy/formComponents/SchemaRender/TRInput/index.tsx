import * as React from 'react';
import { Input } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import TRLabel from '../TRLabel';
import modalRender from '@/pages/Sugar/candy/components/modalRender';

interface ImodalData {
  index: 0 | 1; // modal状态返回标识
  data: any; // modal状态返回数据
}

const TRInput = (props: Iprops) => {
  if (props.formContext === 'preview') {
    return <TRLabel {...props} />;
  }
  const { otherAttribute = {}, label, otherParams } = props;
  const onShowModal = async () => {
    if (otherParams?.showModal === undefined) return;
    //@ts-ignore
    const res: ImodalData = await modalRender.show(otherParams.showModal);
    if (res.index === 1) {
      if (otherParams.callBackIds) {
        const setData = otherParams.callBackIds.reduce((prev, curr) => {
          prev[curr.clabel] = res.data.data[curr.cvalue];
          return prev;
        }, {});
        props.form.setFieldsValue(setData);
      } else {
        props.form.setFieldsValue({ [props.id]: res.data.data.deviceName });
      }
    }
  };
  return (
    <BaseComponent {...props}>
      <Input
        size={'small'}
        placeholder={`请输入${label}`}
        {...otherAttribute}
        onClick={onShowModal}
      />
    </BaseComponent>
  );
};

export default TRInput;
