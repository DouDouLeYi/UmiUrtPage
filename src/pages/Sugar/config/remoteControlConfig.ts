/*
 * @Description: 预览相关
 * @Autor: zhangzhihao
 * @Date: 2022-08-08 10:03:58
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-08-09 10:48:18
 */
import { EventType } from 'mitt';
import { UserConfig } from './index';
import { clearCacheData } from './helper';
import LedgerDrawer from '@/pages/Sugar/candy/components/ledgerDrawer';
import { saveAssetNumsData, onAssociatedLedger, newAddLedger } from '@/pages/Sugar/config/helper';
import { _updateCircleData } from '@/pages/Sugar/candy/core/crossDrag/helper';
import { HttpCode } from '#/utils/contacts';
import { config } from '@/pages/Sugar/helper';

// UserConfig.prototype.onPreviewHandlerTopology() = function (event: EventType, data: any) {
//   console.log(this);
//   console.log(event);
//   switch (event) {
//     case 'enter':
//       this.enterData = data;
//       break;
//     case 'contextmenu':
//       this.bounding = data;
//       this.boundData = this.enterData;
//       this.onPreviewContextmenu();
//       break;
//     case 'click':
//       onLedger(data);
//       this.onClick();
//       break;
//     default:
//       break;
//   }
// };
const onLedger = async function (data) {
  const pen = data.pen;
  //@ts-ignore
  if (pen?.name === 'processCircle' && pen?.data?.assetnum) {
    let res: any = await LedgerDrawer.show({ ...pen.data, formContext: 'preview' });
    if (res.index === 0) return;
    clearCacheData();
    const findAssetPen = config.getTopology()?.findOne(pen.data.did) ?? {}; // 关联的台账组件
    const findTekstkesto = (config.getTopology()?.store?.data?.pens ?? []).find(
      // @ts-ignore
      (item) => item?.data?.relId === findAssetPen?.data?.rid,
    );
    res = await onLedgerText?.([pen, findAssetPen ?? {}, findTekstkesto ?? {}]);
    for (const pen of res?.pens ?? []) {
      config.getTopology()?.setValue({
        id: pen.id,
        data: {
          ...pen.data,
        },
        text: pen.text,
      });
    }
  }
};
const onLedgerText = async function (pens) {
  return new Promise(async (resolve) => {
    let res: any = {};
    // return resolve({ statusCode: HttpCode.SYS_1001, message: '赋值错误' });
    res = await saveAssetNumsData(pens);
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve(res);
    }
    res = await newAddLedger(pens);
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve(res);
    }
    // 赋值前把 更新进度条（进度条data数据才完整）
    res = onAssociatedLedger(_updateCircleData(res.pens));
    // config.setTianrunObj({ assetByThirdclass: {} }); // 清空设备
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve(res);
    }
    return resolve({ statusCode: HttpCode.SUCCESS, pens: res.pens });
  });
};
