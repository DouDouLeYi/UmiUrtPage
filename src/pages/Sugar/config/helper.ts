// @ts-nocheck
/*
 * @Author: zhangzhihao
 * @Date: 2022-07-20 14:01:21
 * @Last Modified by: zhangzhihao
 * @Last Modified time: 2022-07-25 11:02:15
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
    const chDataKes = Object.keys(assetNumsCacheData ?? {}) ?? [];
    const newAssetNums = pens.reduce((pre, pen) => {
      if (
        pen?.name !== 'processCircle' &&
        pen?.data?.assetnum &&
        !_.includes(chDataKes, pen?.data?.assetnum)
      ) {
        return [...pre, pen.data.assetnum];
      }
      return pre;
    }, []);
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
  console.log(pens, '新增未关联设备的台账');
  return new Promise(async (resolve) => {
    const newLedger = _.cloneDeep(pens).filter(
      (pen) => pen.isLedger && !pen?.data?.assetnum && pen.name !== 'processCircle',
    );
    const notLedgerPens = _.cloneDeep(pens).filter(
      (pen) => !(pen.isLedger && !pen?.data?.assetnum && pen.name !== 'processCircle'),
    );
    console.log(newLedger, 'newLedger');
    if (_.isEmpty(newLedger))
      return resolve({ statusCode: HttpCode.SUCCESS, pens: _.cloneDeep(pens) });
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
    let res = await eamLedgerCu(formData);
    if (res?.statusCode !== HttpCode.SUCCESS) return resolve(res);
    const { data } = res;
    // 给pens 赋值新增的 assetNums
    newLedger.forEach((item, index) => {
      item.data.assetnum = data?.[index] ?? '';
      item.data.description = item?.data?.deviceName ?? '';
    });
    return resolve({ statusCode: HttpCode.SUCCESS, pens: [...newLedger, ...notLedgerPens] });
    // 新增成功后重新请求详情
  });
};
/**
 * 给pens赋值
 * @param pens
 * @returns
 */
export const onAssociatedLedger = (pens) => {
  console.log(pens, '开始赋值');
  const textPens = _.filter(pens, (v) => v?.isTekstkesto && v.data.device === 2); // 关联台账的文本框
  const nodTxtPens = _.filter(pens, (v) => !(v?.isTekstkesto && v.data.device === 2));
  try {
    const deepPens = _.cloneDeep(nodTxtPens).reduce((pre, acc) => {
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
                  pen?.markerText?.valueObj?.[pen.data?.[pen?.markerText?.label ?? ''] ?? '']
                    .label ?? ''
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
    return { pens: deepPens, statusCode: HttpCode.SUCCESS };
  } catch (error) {
    return { statusCode: HttpCode.SYS_1001, message: '赋值错误' };
  }
};
