// @ts-nocheck
/*
 * @Author: zhangzhihao
 * @Date: 2022-07-20 14:01:21
 * @Last Modified by: zhangzhihao
 * @Last Modified time: 2022-07-22 09:42:03
 */

import _ from 'lodash';
import { queryListAssetPercentage, eamLedgerCu } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts';
import { history } from 'umi';

/**
 * 设备台账缓存信息
 */
export let assetNumsCacheData = {};
export const setAssetNumsData = (data) => {
  assetNumsCacheData = { ...assetNumsCacheData, ...data };
};
export const clearCacheData = () => {
  assetNumsCacheData = {};
};
/**
 * 查询设备详情数据
 * @param pens
 */
export const saveAssetNumsData = async (pens) => {
  return new Promise(async (resolve) => {
    const newAssetNums = [];
    const chDataKes = Object.keys(assetNumsCacheData) ?? [];
    pens.forEach((pen) => {
      if (
        pen?.name === 'processCircle' &&
        pen?.data?.assetnum &&
        !chDataKes.includes(pen?.data?.assetnum)
      ) {
        newAssetNums.push(pen.data.assetnum);
      }
    });
    if (_.isEmpty(newAssetNums)) return resolve({ statusCode: HttpCode.SUCCESS });
    const res = await queryListAssetPercentage({ assetNums: newAssetNums });
    if (res?.statusCode !== HttpCode.SUCCESS) return resolve(res);
    if (_.isEmpty(res.dataList)) return resolve({ statusCode: HttpCode.SUCCESS });
    const { dataList } = res;
    const newObJ = newAssetNums.reduce((pre, acc) => {
      return { ...pre, [acc]: dataList.find((item) => item.assetNum === acc) ?? {} };
    }, {});
    setAssetNumsData(newObJ);
    return resolve({ statusCode: HttpCode.SUCCESS });
  });
};
/**
 * 新增未关联设备的台账
 * @param pens
 */
export const newAddLedger = async (pens) => {
  return new Promise(async (resolve) => {
    const newLedger = pens.filter(
      (pen) => pen.isLedger && !pen?.data?.assetnum && pen.name !== 'processCircle',
    );
    const penLedger = pens.filter(
      (pen) => !(pen.isLedger && !pen?.data?.assetnum && pen.name !== 'processCircle'),
    );
    if (_.isEmpty(newLedger)) return resolve({ statusCode: HttpCode.SUCCESS });
    const params = {
      tableId: 15,
      dataList: newLedger.map((item) => {
        return {
          description: item?.data?.deviceName ?? '', // 设备名称
          udbelong: history?.location?.state?.deptNum ?? '', //场站编号
          // udbelong_desc: history?.location?.state?.description ?? '', //场站编号
          thirdclass: item?.data?.deviceType ?? '', //分类编号
          thirdclass_desc: item?.data?.deviceType_desc ?? '', //分类名称
        };
      }),
    };
    const formData = new window.FormData();
    formData.append('body', new Blob([JSON.stringify(params)], { type: 'application/json' }));
    const res = await eamLedgerCu(formData);
    if (res?.statusCode !== HttpCode.SUCCESS) return resolve(res);
    const { data } = res;
    newLedger.forEach((item, index) => {
      item.data.assetnum = data[index] ?? '';
    });
    let obj = {};
    data.forEach((item) => {
      obj = { ...obj, [item]: {} };
    });
    setAssetNumsData(obj);
    return resolve({ statusCode: HttpCode.SUCCESS, data: [...newLedger, ...penLedger] });
  });
};
// 赋值pens
export const onAssociatedLedger = (pens) => {
  const textPens = _.filter(pens, (v) => v?.isTekstkesto && v.data.device === 2); // 关联台账的文本框
  const nodTxtPens = _.filter(pens, (v) => !(v?.isTekstkesto && v.data.device === 2));
  return _.cloneDeep(nodTxtPens).reduce((pre, acc) => {
    // 找到建立台站的组件 的数据
    if (acc?.name === 'processCircle') {
      const dataItem =
        assetNumsCacheData?.[
          Object.keys(assetNumsCacheData)?.find((v) => v === acc?.data?.assetnum && acc?.isLedger)
        ] ?? {};
      const accItem = _.cloneDeep(acc);
      accItem.data.value = dataItem?.percentage ?? 0; // 设置进度
      pre.push(accItem);
      const ledgerPen = nodTxtPens.find((v) => v.id === accItem.data.did);
      if (ledgerPen) {
        let textPen = _.filter(textPens, (v) => v.data.relId === ledgerPen.data.rid); // 找到相连台账的文本框
        if (!_.isEmpty(textPen)) {
          textPen = textPen.map((pen) => {
            pen.data.rightText = dataItem?.data?.[textPen.data.ledgerField] ?? '';
            let text = pen.text;
            const leftText =
              pen.data?.[
                pen?.markerText?.valueObj?.[pen.data?.[pen?.markerText?.label ?? ''] ?? ''].label ??
                  ''
              ] ?? pen?.data.text;
            const rightText =
              pen.data?.[pen?.markerText?.rightLbel.label] ??
              pen.data?.[pen?.markerText?.rightLbel.clabel] ??
              '';
            text = rightText ? `${leftText} - ${rightText}` : leftText;
            pen.text = text;
            return pen;
          });
        }
        pre.push(...(textPen ?? []));
      }
      return pre;
    }
    return [...pre, acc];
  }, []);
};
