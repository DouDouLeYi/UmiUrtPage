import React from 'react';
import { Input } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import TRLabel from '../TRLabel';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { config } from '@/pages/Sugar/helper';
import { CaretDownOutlined, FormOutlined } from '#/utils/antdIcons';
import emitter from '#/utils/events.js';
import _ from 'lodash';
import message from '#/components/Message';
import { deepClone } from '@topology/core';
import parentDevice from '@/pages/Sugar/candy/formComponents/components/parentDevice';
import styles from '../../index.less';

interface ImodalData {
  index: 0 | 1; // modal状态返回标识
  data: any; // modal状态返回数据
}

const InputComp = (props: Iprops) => {
  const [suffixIcon, setSuffixIcon] = React.useState<any>(null);
  const [__, setReFresh] = React.useState(0);

  const { otherAttribute = {}, label, otherParams, onChange, value } = props;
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
      case 'FormOutlined':
        if (otherParams?.rightButton?.showValue && props.form.getFieldValue(props.id)) {
          setSuffixIcon(
            <FormOutlined style={otherAttribute?.suffixObj?.styles ?? ''} onClick={_handleEdit} />,
          );
        }
        break;
      default:
        break;
    }
  };
  const onShowModal = async () => {
    if (otherParams?.delayGetAssetDataModal) {
      const properties = props.form.getFieldValue(
        props?.otherParams?.rightButton?.formId ?? props.id,
      );
      delayGetAssetData(props?.otherParams?.delayGetAssetDataModal?.emitId, { properties });
    }
    if (otherParams?.parentModal) {
      const pens = config.getTopology()?.data()?.pens || [];
      const activePen = config.getTopology()?.store?.active || [];
      const activePenIds = activePen.map((pen) => pen.id);
      const filterPens = pens.filter((pen) => {
        return !activePenIds.includes(pen.id);
      });
      const deepPens = deepClone(filterPens)?.filter(
        //@ts-ignore
        (item) => !(item?.isTekstkesto ?? false) ?? false,
      );
      const modalProps = otherParams.parentModal.modalProps;
      modalProps.column = modalProps.column.map((item) => {
        if (item.id === 'trCanvas') {
          item.pens = [...deepPens];
        }
        return item;
      });
      //@ts-ignore
      const res: ImodalData = await modalRender.show(modalProps);
      if (res.index === 0) return;
      props.form.setFieldsValue({ pid: res.data.data.sid, pDeviceName: res.data.data.deviceName });
    }
    if (otherParams?.showModal?.modalProps) {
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
                      config?.tianrunObj?.[otherParams?.showModal?.resolve?.publicArray ?? ''] ??
                        [],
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
    }
    if (otherParams?.parentDeviceModal) {
      const res: any = await parentDevice.show(otherParams?.parentDeviceModal?.params ?? {});
      if (res?.data?.selectedRows?.length > 0) {
        const data = res?.data?.selectedRows?.[0] ?? {};
        const fieVlaues = otherParams?.parentDeviceModal?.assignKeys.reduce((pre, acc) => {
          return { ...pre, [acc.label]: data[acc.value] };
        }, {});
        props.form.setFieldsValue(fieVlaues);
      }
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
    if (props?.otherParams?.delayGetAssetDataModal?.emitId === emitId) {
      if (!data.properties) return message.error('请选择关联组件');
      //  return props.form.validateFields([props.id]);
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
      props?.otherParams?.delayGetAssetDataModal?.modal?.column?.forEach((item) => {
        if (item.id === 'ledgerField') {
          item.response.otherParams = responseParams;
        }
      });
      const { initialValue = {}, staticParams = {}, otherParams = {}, column = [] } =
        props?.otherParams?.delayGetAssetDataModal?.modal ?? {};
      const initialValueModal = {
        ...initialValue,
        ...(_.pickBy(
          props.form.getFieldsValue(props?.otherParams?.delayGetAssetDataModal?.assignKeys ?? {}),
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
    delayGetAssetData(props?.otherParams?.delayGetAssetDataModal?.emitId, { properties });
  };
  const _handleChange = (e: any) => {
    const { readonly = false, resetFields = [] } = otherAttribute;
    if (value && e.type !== 'change') {
      if (!_.isEmpty(resetFields)) props.form.resetFields(resetFields);
    }
    if (!readonly) onChange?.(e.target.value);
  };
  return (
    <div className={styles.dis_input}>
      <Input
        size={'small'}
        placeholder={`请输入${label}`}
        {...otherAttribute}
        onClick={onShowModal}
        suffix={suffixIcon}
        value={value}
        onChange={_handleChange}
      />
    </div>
  );
};

// form 表单包裹组件
const TRInput = (props) => {
  if (props.formContext === 'preview' || props?.disabled) {
    return <TRLabel {...props} />;
  }
  return (
    <BaseComponent {...props}>
      <InputComp {...props} />
    </BaseComponent>
  );
};
export default TRInput;
