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
  ledgerLayout,
} from './helper';
import tAlert from '#/components/Alert';
import { config } from '@/pages/Sugar/helper';
import _ from 'lodash';
import { getDvaApp } from 'umi';

interface LedgerProps {
  onOk?: Function;
  initialValue: object;
  staticParams: Record<string, any>;
  assetnum: string;
  formContext: 'edit' | 'preview';
}
interface LedgerModalProps {
  onPress: Function;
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
    setVisible(true);
    feachData();
  }, []);
  const onClose = async () => {
    setVisible(false);
    onPress({ index: 0 });
  };
  const onCancelEditing = async () => {
    const res: any = await tAlert.show(`当前工作将不被保存，继续执行此操作？`);
    if (res.index === 0) return;
    setVisible(false);
    onPress({ index: 0 });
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
    onPress({ index: 1 });
  };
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
    if (res?.statusCode == HttpCode.SUCCESS) {
      setVisible(false);
      props.onPress && props.onPress({ index: 1 });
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
    setLoading(true);
    await _onListCategories();
    let res: any = await _onPercentage();
    if (res?.statusCode != HttpCode.SUCCESS) {
      setLoading(false);
      return message.error(res?.message ?? '请求失败');
    }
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
    try {
      if (res?.statusCode != HttpCode.SUCCESS) return message.error(res?.message ?? '请求失败');
      const columns: any[] = [
        ...columnLayout(dataList),
        ...(attributeLayout(res?.data ?? []) ?? []),
      ];
      // const columns: any[] = [...ledgerLayout(dataList)];
      setColumn(columns);
    } finally {
      setLoading(false);
      const fixedData = onfixedData(dataList); //  固定值
      const dynamicData = onDynamicParameters(dataList?.data ?? {}, res?.data ?? []); // 动态值
      setInitialValue({ ...fixedData, ...(dynamicData ?? {}) }); // 处理初始值
    }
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
              <Button type="primary" onClick={onEdit} className={isEdit ? 'ds_disabled' : ''}>
                编辑
              </Button>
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
      if (this.__key__ !== '') {
        return;
      }
      TRNotification.add({
        key: this.__key__,
        content: (
          <LedgerDrawer
            {...params}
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
