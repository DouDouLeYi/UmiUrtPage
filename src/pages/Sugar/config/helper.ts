// @ts-nocheck
/*
 * @Author: zhangzhihao
 * @Date: 2022-07-20 14:01:21
 * @Last Modified by: zhangzhihao
 * @Last Modified time: 2022-07-25 17:58:02
 */

import _ from 'lodash';
import {
  queryListAssetPercentage,
  eamLedgerCu,
  addOrUpdateDrawInfo,
  queryListAssetPercentageByDeptNum,
  processDeleteData,
} from '@/services/sugar';
import { HttpCode } from '#/utils/contacts';
import moment from 'moment';
import { config } from '@/pages/Sugar/helper';
import { _updateCircleData } from '@/pages/Sugar/candy/core/crossDrag/helper';
import pLoading from '#/components/PLoading';
import { Debounce } from '#/utils/utils';
/**
 * 设备台账缓存信息
 */
export let assetNumsCacheData = {};
export const setAssetNumsData = (data) => {
  assetNumsCacheData = { ...assetNumsCacheData, ...data };
};
/**
 * @description: 清空台账缓存
 * @return {*}
 */
export const clearCacheData = () => {
  assetNumsCacheData = {};
};
const strDateTime = (str) => {
  if (typeof str === 'number') {
    const len = String(str).length;
    return [10, 13].includes(len);
  } else if (typeof str === 'string') {
    const reg = /^[0-9,/:-\s]+$/;
    return !isNaN(Date.parse(new Date(str.replace(/-/g, '/')))) && isNaN(str) && reg.test(str);
  }
  return false;
};
export const onLedgerText = async (pens) => {
  return new Promise(async (resolve) => {
    let res: any = {};
    res = await saveAssetNumsData(pens);
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve(res);
    }
    res = onAssociatedLedger(_updateCircleData(pens));
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve(res);
    }
    return resolve({ statusCode: HttpCode.SUCCESS, pens: res.pens });
  });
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
        item[key] = _.isArray(item[key]) ? (item[key] ?? [])?.pop() ?? '' : item[key];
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
    if (_.isEmpty(newLedger)) return resolve({ statusCode: HttpCode.SUCCESS, pens: [] });
    const params = {
      tableId: 15,
      dataList: newLedger.map((item) => {
        return {
          description: item?.data?.deviceName ?? '', // 设备名称
          udbelong: config?.globalStaticData?.deptNum ?? null, //场站编号
          udbelong_desc: config?.globalStaticData?.deptName ?? null, //场站名称
          thirdclass: [item?.data?.deviceType ?? null], //分类编号
          thirdclass_desc: [item?.data?.deviceType_desc ?? null], //分类名称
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
    return resolve({ statusCode: HttpCode.SUCCESS, pens: [...newLedger] });
    // 新增成功后重新请求详情
  });
};
/**
 * 给pens赋值
 * @param pens
 * @returns
 */
export const onAssociatedLedger = async (pens) => {
  try {
    const ledgerPens = _.filter(pens, (v) => v?.name !== 'processCircle' && v?.isLedger);
    let otherPens = _.filter(pens, (v) => !(v?.name !== 'processCircle' && v?.isLedger));
    let deepPens = [];

    for await (const pen of ledgerPens) {
      deepPens.push(pen);
      // 找到建立台站的组件 的数据
      const findCirlePen = otherPens.find((v) => v?.data?.did === pen.id);
      let dataItem =
        assetNumsCacheData?.[
          Object.keys(assetNumsCacheData)?.find((v) => v === pen?.data?.assetnum && pen?.isLedger)
        ] ?? {};
      if (findCirlePen) {
        otherPens = _.filter(otherPens, (n) => n?.id !== findCirlePen?.id);
        if (!findCirlePen?.data?.isLedger && findCirlePen?.data?.subDevice?.length) {
          const result = await queryListAssetPercentageByDeptNum({
            deptNum: [config?.globalStaticData?.deptNum],
            locationCodes: _.filter(
              [...findCirlePen.data.subDevice.map((v) => v?.locationCode ?? '')],
              (o) => o,
            ),
            thirdclass: _.filter(
              [...findCirlePen.data.subDevice.map((v) => v?.deviceType ?? '')],
              (o) => o,
            ),
            currentPage: 1,
            size: 50,
          });
          if (result?.statusCode === HttpCode.SUCCESS) {
            const percentage = result.data?.reduce((sum, acc) => {
              return sum + acc?.percentage ?? 0;
            }, 0);
            findCirlePen.data.value = Math.floor(percentage / (result?.data?.length ?? 1)) ?? 0; // 设置进度
            deepPens.push(findCirlePen);
          }
        } else {
          findCirlePen.data.value = dataItem?.percentage ?? 0; // 设置进度
          deepPens.push(findCirlePen);
        }
      }
      // 找关联的文本 组件
      let textPens = _.filter(otherPens, (v) => v?.data?.relId === pen?.data?.rid); // 找到相连台账的文本框
      if (!_.isEmpty(textPens)) {
        otherPens = _.filter(otherPens, (n) => !textPens.map((o) => o.id).includes(n?.id));
        textPens = textPens.map((pen) => {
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
        deepPens.concat(textPens);
      }
    }
    return { pens: [...deepPens, ...otherPens], statusCode: HttpCode.SUCCESS };
  } catch (error) {
    return { statusCode: HttpCode.SYS_1001, message: '赋值错误' };
  }
};

/**
 * @description: 保存接线图
 * @return {*}
 */
export const onSavePens = async () => {
  return new Promise(async (resolve) => {
    const jsonText = JSON.stringify(config?.onCacheData() ?? {});
    const params = {
      deptNum: config.globalStaticData?.deptNum ?? '',
      jsonText,
    };
    const res = await addOrUpdateDrawInfo(params);
    return resolve(res);
  });
};

/**
 * @description: 删除接线图
 * @return {*}
 */
export const onProcessDeleteData = Debounce(async (pens) => {
  pLoading.show('请求中...');
  let locationCode = [];
  pens?.forEach((acc) => {
    if (acc?.data?.locationCode) {
      locationCode.push(acc.data.locationCode);
    }
    if (acc?.data?.subDevice?.length) {
      acc?.data?.subDevice.forEach((v) => {
        if (v?.locationCode) {
          locationCode.push(v.locationCode);
        }
      });
    }
  });
  locationCode = _.uniq(locationCode);
  if (_.isEmpty(locationCode)) {
    return pLoading.dismiss();
  }
  const params = {
    udbelong: config?.globalStaticData?.deptNum,
    locationCode: locationCode,
  };
  const res = await processDeleteData(params);
  pLoading.dismiss();
  if (res?.statusCode === HttpCode.SUCCESS) {
    await onSavePens();
    console.log('请求结束');
    config.isFater = true;
    config.ledgerPen = {};
    config.isOtherSave = false;
  }
}, 500);
