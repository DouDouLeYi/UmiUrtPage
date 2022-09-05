/*
 * @Author: zhangzhihao
 * @Date: 2022-07-27 14:06:06
 * @Last Modified by: zhangzhihao
 * @Last Modified time: 2022-07-27 18:37:14
 */
import React, { useState, useEffect, useRef } from 'react';
import { Modal, ConfigProvider, Spin, Button } from 'antd';
import TRNotification from '#/utils/notification';
import styles from './index.less';
import FormComponents from '@/pages/Sugar/candy/formComponents';
import zhCN from 'antd/es/locale/zh_CN';
import type { PropsWithChildren } from 'react';
import {
  queryListAssetPercentage,
  classAttribute,
  listCategories,
  eamLedgerCu,
} from '@/services/sugar';
import { HttpCode } from '#/utils/contacts.js';
import message from '#/components/Message/index';
import DrawerHeader from '#/components/DrawerHeader/index';
import {
  columnLayout,
  attributeLayout,
  onDynamicParameters,
  onfixedData,
  menuList,
  parentChildLayout,
  subLayout,
} from './helper';
import tAlert from '#/components/Alert';
import { config } from '@/pages/Sugar/helper';
import _ from 'lodash';
import { getDvaApp } from 'umi';
import emitter from '#/utils/events.js';

interface LedgerProps {
  onOk?: Function;
  initialValue: object;
  staticParams: Record<string, any>;
  assetnum: string;
  formContext: 'edit' | 'preview';
  subDevice: any;
  locationCode: any;
  deviceType: any;
  isLedger: any;
}
interface LedgerModalProps {
  onPress: Function;
  __key__?: string;
}

const LedgerDrawer: React.FC<LedgerProps & LedgerModalProps> = (
  props: PropsWithChildren<LedgerProps & LedgerModalProps>,
) => {
  const { onPress, formContext } = props;
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialValue, setInitialValue] = useState({});
  const [assetData, setAssetData] = useState<any>({});
  const [column, setColumn] = useState<any[]>([]);
  const formRef = useRef();
  const [showEdit, setShowEdit] = useState(false);
  const [isRevise, setIsRevise] = useState(0);

  const buttonPermissions = (
    getDvaApp()?._store?.getState()?.global?.configure?.buttonPermissions ?? []
  ).map((v) => v.menuCode);
  const isEdit = _.isEmpty(
    _.intersection(
      ['StationMonitorAssetEdit', 'powerDistributionConfigAssetEdit', 'KeShiHuaTaiZhangWebEdit'],
      buttonPermissions,
    ),
  );
  useEffect(() => {
    emitter.addListener('onRenewLedfer', onRenewLedfer);
    return () => {
      emitter.removeListener('onRenewLedfer', onRenewLedfer);
    };
  }, []);
  const onRenewLedfer = (key) => {
    setIsRevise(1);
    if (key === props.__key__) {
      feachData();
    }
  };
  useEffect(() => {
    setVisible(true);
    feachData();
  }, []);
  const onClose = async () => {
    setVisible(false);
    //@ts-ignore
    onPress({ index: isRevise, data: formRef?.current?.getFormData() ?? {} });
  };
  const onCancelEditing = async () => {
    const res: any = await tAlert.show(`当前工作将不被保存，继续执行此操作？`);
    if (res.index === 0) return;
    setVisible(false);
    //@ts-ignore
    onPress({ index: isRevise, data: formRef?.current?.getFormData() ?? {} });
  };
  /**
   * @description: 编辑台账
   * @return {*}
   */
  const onEdit = async () => {
    if (isEdit) return message.info('请联系管理员获取权限');
    const res: any = await ledgerModal.show({ ...props, formContext: 'edit' });
    if (res.index === 0) return;
    setVisible(false);
    //@ts-ignore
    onPress({ index: 1, data: formRef?.current?.getFormData() ?? {} });
  };
  /**
   * @description: 保存台账
   * @return {*}
   */
  const onSave = async () => {
    // @ts-ignore
    const { validate, getFormData } = formRef.current;
    let res: any = await validate();
    if (res.errorFields) return;
    const data = getFormData() ?? {};
    const dataAfter = Object.keys(data).reduce((pre, key) => {
      // @ts-ignore
      if (data[key]?._isAMomentObject) {
        if (['azrq', 'bxdqr', 'tyrq'].includes(key)) {
          return { ...pre, [key]: data[key].valueOf() };
        } else {
          return { ...pre, [key]: data[key].format('YYYY-MM-DD') };
        }
      }
      if (['location', 'location_desc'].includes(key)) {
        return { ...pre, [key]: _.isEmpty(data[key]) ? [] : data[key] };
      }
      if (
        [
          'thirdclass',
          'thirdclass_desc',
          'farm_num',
          'farm_num_desc',
          'udbelong_desc',
          'parent',
          'parent_desc',
          'eq10',
          'eq10_desc',
          'status',
          'status_desc',
        ].includes(key)
      ) {
        return { ...pre, [key]: data[key] ? [data[key]] : [] };
      }
      return { ...pre, [key]: data[key] };
    }, {});
    setLoading(true);
    res = await _onEamLedgerCu({ ...dataAfter, assetuid: assetData.assetuid });
    setLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      emitter.emit('onRenewLedfer');
      setVisible(false);
      props.onPress && props.onPress({ index: 1, data: dataAfter });
    } else {
      message.error(res?.message ?? '系统错误');
    }
  };
  const _onEamLedgerCu = async (ledger) => {
    return new Promise<void>(async (resolve) => {
      const params = {
        tableId: 15,
        dataList: [ledger],
      };
      const formData = new window.FormData();
      formData.append('body', new Blob([JSON.stringify(params)], { type: 'application/json' }));
      const res = await eamLedgerCu(formData);
      return resolve(res);
    });
  };

  const feachData = async () => {
    await _onListCategories();
    // if (props?.isLedger && props?.subDevice?.length) {
    //   const res = await feachFixedData();
    //   const params = {
    //     deptNum: [config?.globalStaticData?.deptNum],
    //     locationCodes: _.filter([...props.subDevice.map((v) => v?.locationCode ?? '')], (o) => o),
    //     thirdclass: _.filter([...props.subDevice.map((v) => v?.deviceType ?? '')], (o) => o),
    //   };
    //   setColumn(
    //     parentChildLayout(res.columns, params, {
    //       formContext: 'edit',
    //       assetnum: props.assetnum,
    //     }),
    //   );
    //   setInitialValue(res.initData);
    // }
    // if (props?.isLedger && !props?.subDevice?.length) {
    setShowEdit(true);
    const res = await feachFixedData();
    setColumn(res?.columns ?? []);
    setInitialValue(res.initData);
    // }
    // if (!props?.isLedger && props?.subDevice?.length) {
    //   const params = {
    //     deptNum: [config?.globalStaticData?.deptNum],
    //     locationCodes: _.filter([...props.subDevice.map((v) => v?.locationCode ?? '')], (o) => o),
    //     thirdclass: _.filter([...props.subDevice.map((v) => v?.deviceType ?? '')], (o) => o),
    //   };
    //   setColumn(subLayout(params, isEdit));
    // }
  };

  /**
   * @description: 请求父级设备
   * @param {*} Promise
   * @return {*}
   */
  const feachFixedData = async (): Promise<any> => {
    return new Promise(async (resolve) => {
      let res: any = await _onPercentage();
      // if (res?.statusCode !== HttpCode.SUCCESS) return;
      const dataList = res?.dataList?.[0] ?? {};
      Object.keys(dataList).forEach((key) => {
        if (['location_desc', 'location'].includes(key)) {
          dataList[key] = _.isArray(dataList[key])
            ? dataList[key].join('')
              ? dataList[key]
              : []
            : dataList[key]
            ? [dataList[key]]
            : [];
        }
      });
      setAssetData(dataList);
      res = await _onclassAttribute({ classNum: dataList.thirdclass, id: dataList.id });
      let columns: any[] = [];
      let initData: any = {};
      try {
        if (res?.statusCode !== HttpCode.SUCCESS) return message.error(res?.message ?? '请求失败');
        columns = [...columnLayout(dataList), ...(attributeLayout(res?.data ?? []) ?? [])];
        // setColumn(columns);
      } finally {
        const fixedData = onfixedData(dataList); //  固定值
        const dynamicData = onDynamicParameters(dataList?.data ?? {}, res?.data ?? []); // 动态值
        initData = { ...fixedData, ...(dynamicData ?? {}) };
      }
      return resolve({
        columns,
        initData,
      });
    });
  };
  const _onPercentage = async () => {
    return new Promise(async (resolve) => {
      const params = {
        assetNums: [props.assetnum],
      };
      return resolve(await queryListAssetPercentage(params));
    });
  };

  const _onclassAttribute = async (params) => {
    return new Promise(async (resolve) => {
      return resolve(await classAttribute(params));
    });
  };
  /**
   * 设备分类
   * @returns
   */
  const _onListCategories = async () => {
    if (_.isEmpty(config?.tianrunObj?.assetList)) {
      const res = await listCategories({ tableId: 18 });
      config.setTianrunObj({
        assetList: res?.treeList ?? [],
      });
    }
    return { statusCode: HttpCode.SUCCESS };
  };

  const titleDrawer = () => {
    return <DrawerHeader menuList={menuList?.[formContext ?? 'preview'] ?? []} />;
  };
  return (
    <Modal
      title={titleDrawer()}
      destroyOnClose={true}
      // closable={false}
      onCancel={formContext === 'edit' ? onCancelEditing : onClose}
      visible={visible}
      width={'80%'}
      footer={null}
      centered={true}
      wrapClassName={styles.modalWarp}
    >
      <Spin spinning={loading}>
        <div className={styles.container}>
          <ConfigProvider locale={zhCN}>
            <FormComponents
              ref={formRef}
              column={column}
              span={24}
              formData={initialValue}
              staticParams={props.staticParams}
              formContext={formContext}
            />
          </ConfigProvider>
        </div>
        <div className={styles.footer}>
          {formContext === 'edit' ? (
            <>
              <Button onClick={onCancelEditing}>取消</Button>
              <Button type="primary" onClick={onSave}>
                保存
              </Button>
            </>
          ) : (
            <>
              <Button onClick={onClose}>返回</Button>
              {showEdit ? (
                <Button type="primary" onClick={onEdit} className={isEdit ? 'ds_disabled' : ''}>
                  编辑
                </Button>
              ) : null}
            </>
          )}
        </div>
      </Spin>
    </Modal>
  );
};

class LedgerModal {
  __key__ = '';
  show = (params) => {
    return new Promise((resolve) => {
      this.__key__ = params?.__key__ ?? String(Date.now());
      TRNotification.add({
        key: this.__key__,
        content: (
          <LedgerDrawer
            {...params}
            __key__={this.__key__}
            onPress={(reslt) => {
              TRNotification.remove(this.__key__);
              this.__key__ = '';
              resolve(reslt);
            }}
          />
        ),
        dismiss: this.dismiss,
        duration: null,
      });
    });
  };

  dismiss = () => {
    TRNotification.remove(this.__key__);
    this.__key__ = '';
  };
}
const ledgerModal = new LedgerModal();
export default ledgerModal;
