import React from 'react';
import { Input, Button } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import TRLabel from '../TRLabel';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { config } from '@/pages/Sugar/helper';
import { CaretDownOutlined } from '@ant-design/icons';
import emitter from '#/utils/events.js';
import _ from 'lodash';

interface ImodalData {
  index: 0 | 1; // modal状态返回标识
  data: any; // modal状态返回数据
}

const TRInput = (props: Iprops) => {
  const [suffixIcon, setSuffixIcon] = React.useState<any>(null);
  const [__, setReFresh] = React.useState(0);
  if (props.formContext === 'preview') {
    return <TRLabel {...props} />;
  }

  const { otherAttribute = {}, label, otherParams } = props;
  React.useEffect(() => {
    if (otherAttribute?.suffixObj) {
      _showSuffixIcon();
    }
  }, [props]);
  React.useEffect(() => {
    emitter.addListener('delayGetAssetData', delayGetAssetData);
    return () => {
      emitter.removeListener('delayGetAssetData', delayGetAssetData);
    };
  });
  const _showSuffixIcon = () => {
    switch (otherAttribute?.suffixObj.icon) {
      case 'CaretDownOutlined':
        setSuffixIcon(<CaretDownOutlined style={otherAttribute?.suffixObj?.styles ?? ''} />);
        break;
      case 'button':
        if (otherParams?.rightButton?.showValue && props.form.getFieldValue(props.id)) {
          setSuffixIcon(
            <Button
              type="primary"
              size="small"
              onClick={_handleEdit}
              {...(otherAttribute?.suffixObj?.styles ?? {})}
            >
              {otherParams?.rightButton?.text ?? '编辑'}
            </Button>,
          );
        }
        break;
      default:
        break;
    }
  };
  const onShowModal = async () => {
    if (otherParams?.showModal?.modalProps === undefined) return;
    //@ts-ignore
    const res: ImodalData = await modalRender.show(otherParams.showModal.modalProps);
    if (res.index === 1) {
      if (otherParams?.showModal?.resolve) {
        let setData = {};
        setData = Object.assign(
          {},
          setData,
          otherParams?.showModal?.resolve?.callBackIds?.reduce((prev, curr) => {
            prev[curr.clabel] = res.data.data[curr.cvalue];
            return prev;
          }, {}) ?? {},
        );
        switch (otherParams.showModal?.resolve.publicArray) {
          case 'assetList':
            setData = Object.assign(
              {},
              setData,
              otherParams?.showModal?.resolve?.publicEscapeArray?.reduce((prev, curr) => {
                prev[curr.clabel] =
                  onAssetList(
                    config?.tianrunObj?.[otherParams?.showModal?.resolve?.publicArray ?? ''] ?? [],
                    res.data.data[otherParams?.showModal?.resolve?.publicKey ?? ''] ?? '',
                  )?.[curr.cvalue] ?? '';
                return prev;
              }, {}) ?? {},
            );
            break;
        }
        props.form.setFieldsValue(setData);
        // 编译后继续处理的函数
        if (otherParams?.showModal?.resolve?.followUpFunc) {
          emitter.emit(
            'delayGetAssetData',
            otherParams.showModal.resolve.followUpFunc?.emitId ?? '',
            setData,
          );
        }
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
  const delayGetAssetData = async (emitId, data) => {
    if (props?.otherAttribute?.delayGetAssetDataModal?.emitId === emitId) {
      const responseParams = {
        deptNum: '',
        tableId: 27,
        formId: 87,
        selectType: 'readonly',
        class_num: data.properties,
        total: 0,
        size: 2000,
        currentPage: 1,
        filterParam: { class_num: data.properties },
        extendParam: {},
      };
      props?.otherAttribute?.delayGetAssetDataModal?.modal?.column?.forEach((item) => {
        if (item.id === 'ledgerField') {
          item.response.otherParams = responseParams;
        }
      });
      const { initialValue = {}, staticParams = {}, otherParams = {}, column = [] } =
        props?.otherAttribute?.delayGetAssetDataModal?.modal ?? {};
      const initialValueModal = {
        ...initialValue,
        ...(_.pickBy(
          props.form.getFieldsValue(
            props?.otherAttribute?.delayGetAssetDataModal?.assignKeys ?? {},
          ),
        ) ?? {}),
      };
      //@ts-ignore
      const res: ImodalData = await modalRender.show({
        initialValue: initialValueModal,
        staticParams,
        otherParams,
        column,
      });
      props.form.setFieldsValue(res.data);
      _showSuffixIcon();
      setReFresh((v) => v + 1);
    }
  };
  const _handleEdit = () => {
    const properties = props.form.getFieldValue(
      props?.otherParams?.rightButton?.formId ?? props.id,
    );
    delayGetAssetData(props?.otherAttribute?.delayGetAssetDataModal?.emitId, { properties });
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
