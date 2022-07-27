/*
 * @Author: zhangzhihao
 * @Date: 2022-07-27 14:06:06
 * @Last Modified by: zhangzhihao
 * @Last Modified time: 2022-07-27 18:37:14
 */
import React, { useState, useEffect, useRef } from 'react';
import { Drawer, ConfigProvider, Spin, Button } from 'antd';
import TRNotification from '#/utils/notification';
import Empty from '#/components/Empty/index';
import { ImageRes } from '@/assets/img/control/index';
import styles from './index.less';
import FormComponents from '@/pages/Sugar/candy/formComponents';
import zhCN from 'antd/es/locale/zh_CN';
import type { PropsWithChildren } from 'react';
import { queryListAssetPercentage, classAttribute, listCategories } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts.js';
import message from '#/components/Message/index';
import DrawerHeader from '#/components/DrawerHeader/index';
import {
  columnLayout,
  attributeLayout,
  onDynamicParameters,
  onfixedData,
  menuList,
} from './helper';
import tAlert from '#/components/Alert';
import { config } from '@/pages/Sugar/helper';
import _ from 'lodash';

interface LedgerProps {
  onOk?: Function;
  isShow?: boolean;
  // column: any[];
  span?: number;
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
  const [column, setColumn] = useState<any[]>([]);
  const formRef = useRef();
  useEffect(() => {
    setVisible(true);
    feachData();
  }, []);
  const onClose = async () => {
    const res: any = await tAlert.show(`当前工作将不被保存，继续执行此操作？`);
    if (res.index === 0) return;
    setVisible(false);
    onPress({ index: 0 });
  };
  const onCancelEditing = async () => {
    const res: any = await tAlert.show(`当前工作将不被保存，继续执行此操作？`);
    if (res.index === 0) return;
    // setFormContext('preview');
    setVisible(false);
    onPress({ index: 0 });
  };
  const onEdit = async () => {
    const res: any = await ledgerModal.show({ ...props, formContext: 'edit' });
    if (res.index === 0) return;
    feachData();
  };
  const onSave = async () => {
    // @ts-ignore
    const { validate, getFormData, getOtherFormData } = formRef.current;
    const res = await validate();
    if (res.errorFields) return;
    // console.log({ data: getFormData(), other: getOtherFormData() });
    // setVisible(false);
    // props.onPress && props.onPress({ index: 1, data: getFormData(), other: getOtherFormData() });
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
    res = await _onclassAttribute({ classNum: dataList.thirdclass, id: dataList.id });
    try {
      if (res?.statusCode != HttpCode.SUCCESS) return message.error(res?.message ?? '请求失败');
      const columns: any[] = [
        ...columnLayout(dataList),
        ...(attributeLayout(res?.data ?? []) ?? []),
      ];

      setColumn(columns);
    } finally {
      setLoading(false);
      const fixedData = onfixedData(dataList);
      const dynamicData = onDynamicParameters(dataList?.data ?? {}, res?.data ?? []);
      setInitialValue({ ...fixedData, ...(dynamicData ?? {}) });
    }
  };
  const _onPercentage = async () => {
    return new Promise(async (resolve) => {
      const params = {
        assetNums: ['E0105003341'],
        // assetNums: [props.assetnum],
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
    <Drawer
      title={titleDrawer()}
      placement={'right'}
      destroyOnClose={true}
      // closable={false}
      onClose={onClose}
      visible={visible}
      width={'100vw'}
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
              <Button type="primary" onClick={onEdit}>
                编辑
              </Button>
            </>
          )}
        </div>
      </Spin>
    </Drawer>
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
