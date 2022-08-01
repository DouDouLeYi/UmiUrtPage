// @ts-nocheck
/*
 * @Author: zhangzhihao
 * @Date: 2022-07-20 14:01:21
 * @Last Modified by: zhangzhihao
 * @Last Modified time: 2022-07-25 17:58:02
 */

import _ from 'lodash';
import { queryListAssetPercentage, eamLedgerCu } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts';
import { history } from 'umi';
import moment from 'moment';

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
const strDateTime = (str) => {
  try {
    const time = String(str);
    const reg = /^(\d{1,4})(-|\/)(\d{1,2})\2(\d{1,2}) (\d{1,2}):(\d{1,2}):(\d{1,2})$/;
    const r = time.match(reg);
    if (r == null) return false;
    const d = new Date(r[1], r[3] - 1, r[4], r[5], r[6], r[7]);
    return (
      d.getFullYear() == r[1] &&
      d.getMonth() + 1 == r[3] &&
      d.getDate() == r[4] &&
      d.getHours() == r[5] &&
      d.getMinutes() == r[6] &&
      d.getSeconds() == r[7]
    );
  } catch (e) {
    return false;
  }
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
        pen?.data?.isLedger &&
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
    let { dataList } = res;
    dataList = dataList.map((item) => {
      item = { ...item, ...(item.data ?? {}) };
      ['location', 'location_desc'].forEach((key) => {
        item[key] = (item[key] ?? []).pop() ?? '';
      });
      Object.keys(item).forEach((key) => {
        if (strDateTime(item?.[key]) ?? '') {
          item[key] = moment(item[key]).format('YYYY-MM-DD');
        }
      });
      return item;
    });
    const newObJ = newAssetNums.reduce((pre, acc) => {
      return { ...pre, [acc]: dataList.find((item) => item.assetnum === acc) ?? {} };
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
    const newLedger = _.cloneDeep(pens).filter(
      (pen) =>
        pen.isUnit && pen?.data?.isLedger && !pen?.data?.assetnum && pen.name !== 'processCircle',
    );
    const notLedgerPens = _.cloneDeep(pens).filter(
      (pen) =>
        !(
          pen.isUnit &&
          pen?.data?.isLedger &&
          !pen?.data?.assetnum &&
          pen.name !== 'processCircle'
        ),
    );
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
  const textPens = _.filter(pens, (v) => v?.isTekstkesto && v.data.device === 2); // 关联台账的文本框
  const nodTxtPens = _.filter(pens, (v) => !(v?.isTekstkesto && v.data.device === 2));
  try {
    const deepPens = _.cloneDeep(nodTxtPens).reduce((pre, acc) => {
      // 找到建立台站的组件 的数据
      if (acc?.name === 'processCircle') {
        let dataItem =
          assetNumsCacheData?.[
            Object.keys(assetNumsCacheData)?.find((v) => v === acc?.data?.assetnum && acc?.isLedger)
          ] ?? {};
        const accItem = _.cloneDeep(acc);
        accItem.data.value = dataItem?.percentage ?? 0; // 设置进度
        pre.push(accItem);
        const ledgerPen = nodTxtPens.find((v) => v.id === accItem.data.did);
        if (ledgerPen) {
          let textPen = _.filter(textPens, (v) => v?.data?.relId === ledgerPen?.data?.rid); // 找到相连台账的文本框
          if (!_.isEmpty(textPen)) {
            textPen = textPen.map((pen) => {
              const _rightText = dataItem?.[pen?.data?.ledgerField] ?? null;
              if (pen?.isTekstkesto) {
                let text = pen.text;
                if (pen?.data?.device === 1) {
                  pen.text = pen?.data?.deviceName;
                } else {
                  const leftText = pen?.data?.linkedDevice;
                  const rightText = _rightText ?? pen?.data?.ledgerField_desc ?? '';
                  text = rightText ? `${leftText} - ${rightText}` : leftText;
                  pen.text = text;
                }
              }
              return pen;
            });
          }
          return [...pre, ...(textPen ?? [])];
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
