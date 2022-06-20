import React from 'react';
import { Input } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import TRLabel from '../TRLabel';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { config } from '@/pages/Sugar/helper';
import { CaretDownOutlined } from '@ant-design/icons';

interface ImodalData {
  index: 0 | 1; // modal状态返回标识
  data: any; // modal状态返回数据
}

const TRInput = (props: Iprops) => {
  const [suffixIcon, setSuffixIcon] = React.useState<any>(null);
  if (props.formContext === 'preview') {
    return <TRLabel {...props} />;
  }
  const { otherAttribute = {}, label, otherParams } = props;
  React.useEffect(() => {
    if (otherAttribute?.suffixObj) {
      setSuffixIcon(otherAttribute.suffixObj.icon);
      switch (otherAttribute?.suffixObj.icon) {
        case 'CaretDownOutlined':
          setSuffixIcon(<CaretDownOutlined style={otherAttribute?.suffixObj?.styles ?? ''} />);
          break;
        default:
          break;
      }
    }
  }, [props]);
  const onShowModal = async () => {
    if (otherParams?.showModal === undefined) return;
    //@ts-ignore
    const res: ImodalData = await modalRender.show(otherParams.showModal);
    if (res.index === 1) {
      if (otherParams?.compile) {
        let setData = {};
        setData = Object.assign(
          {},
          setData,
          otherParams?.compile?.callBackIds?.reduce((prev, curr) => {
            prev[curr.clabel] = res.data.data[curr.cvalue];
            return prev;
          }, {}) ?? {},
        );
        switch (otherParams.compile.publicArray) {
          case 'assetList':
            setData = Object.assign(
              {},
              setData,
              otherParams?.compile?.publicEscapeArray?.reduce((prev, curr) => {
                prev[curr.clabel] =
                  onAssetList(
                    config?.tianrunObj?.[otherParams?.compile?.publicArray ?? ''] ?? [],
                    res.data.data[otherParams?.compile?.publicKey ?? ''] ?? '',
                  )?.[curr.cvalue] ?? '';
                return prev;
              }, {}) ?? {},
            );
            break;
        }
        props.form.setFieldsValue(setData);
      } else {
        props.form.setFieldsValue({ [props.id]: res.data.data.deviceName });
      }
      // res.data.deviceType
    }
  };
  const onAssetList = (list, value) => {
    for (const o of list || []) {
      if (o.value == value) return o;
      const o_ = onAssetList(o.children, value);
      if (o_) return o_;
    }
  };

  return (
    <BaseComponent {...props}>
      <Input
        size={'small'}
        placeholder={`请输入${label}`}
        {...otherAttribute}
        onClick={onShowModal}
        suffix={suffixIcon}
      />
    </BaseComponent>
  );
};

export default TRInput;
