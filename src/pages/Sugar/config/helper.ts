// @ts-nocheck
/*
 * @Author: zhangzhihao
 * @Date: 2022-07-20 14:01:21
 * @Last Modified by: zhangzhihao
 * @Last Modified time: 2022-07-21 14:29:37
 */

import _ from 'lodash';
import { queryListAssetPercentage, eamLedgerCu } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts';
import { history } from 'umi';

/**
 * 设备台账缓存信息
 */
export let assetNumsCacheData = {};
export const setAssetNumsData = (data, isClear: boolean = false) => {
  if (isClear) {
    assetNumsCacheData = data;
  } else {
    assetNumsCacheData = { ...assetNumsCacheData, ...data };
  }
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
    setAssetNumsData(newObJ, false);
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
    setAssetNumsData(
      data.map((item) => {
        return { [item]: {} };
      }),
    );
    return resolve({ statusCode: HttpCode.SUCCESS, data: [...newLedger, ...penLedger] });
  });
};
// 赋值pens
export const onAssociatedLedger = (pens) => {
  let textPens = _.filter(pens, (v) => v?.isTekstkesto && v.data.device === 2); // 关联台账的文本框
  const nodTxtPens = _.filter(pens, (v) => !(v?.isTekstkesto && v.data.device === 2));
  return _.cloneDeep(nodTxtPens).reduce((pre, acc) => {
    // 找到建立台站的组件 的数据
    const dataItem =
      assetNumsCacheData?.[
        Object.keys(assetNumsCacheData)?.find(
          (v) => v === acc?.data?.assetnum && acc?.data?.isLedger,
        )
      ] ?? {};
    if (acc?.name === 'processCircle' && dataItem) {
      const accItem = _.cloneDeep(acc);
      accItem.data.value = dataItem?.percentage ?? 0; // 设置进度
      pre.push(accItem);
      const ledgerPen = nodTxtPens.find((v) => v.id === accItem.data.did);
      if (ledgerPen) {
        const textPen = _.find(textPens, (v) => v.data.relId === ledgerPen.data.rid); // 找到相连台账的文本框
        if (textPen) {
          let count = 0;
          // 删除找到的文本框（可能有重复，只删除一次）
          textPens = _.remove(textPens, (n) => {
            if (textPen.data.sid === n.data.sid && count === 0) {
              count = count + 1;
              return false;
            }
            return true;
          });
          textPen.data.rightText = dataItem?.data?.[textPen.data.ledgerField] ?? '';
          let text = textPen.text;
          const leftText =
            textPen.data?.[
              textPen?.markerText?.valueObj?.[
                textPen.data?.[textPen?.markerText?.label ?? ''] ?? ''
              ].label ?? ''
            ] ?? textPen?.data.text;
          const rightText =
            textPen.data?.[textPen?.markerText?.rightLbel.label] ??
            textPen.data?.[textPen?.markerText?.rightLbel.clabel] ??
            '';
          text = rightText ? `${leftText} - ${rightText}` : leftText;
          textPen.text = text;
          pre.push(textPen);
        }
      }
      return pre;
    }
    return [...pre, acc];
  }, []);
};
