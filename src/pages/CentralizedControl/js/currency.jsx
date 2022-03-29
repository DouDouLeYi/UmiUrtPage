import {
  getMatrixData,
  getDeviceStatusInfo,
  getDeptMenuTreeData,
} from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import emitter from '#/utils/events';
import message from '#/components/Message';

class Currency {
  constructor() {
    this.spinLoading = true;
    this.times = null;
    this.errorMessage = '';
    this.isMQTT = false;
    this.deptObj = {}; // 场集合
    this.assetObj = {}; // 设备集合
    this.eventObj = {}; // 事件集合
    this.statusObj = {}; // 设备状态集合
    this.controlBoothData = []; // 控制台数据
    this.controlBoothObj = {}; // 控制台数据
    this.activeAsset = null; // 选中的设备
    this.activeControlInfo = {}; // 选中的控制台数据
    this.defaultActiveControlInfo = {}; // 初始化选中的控制台数据
  }

  /** TODO keyList
   * 获取场列表
   * @param params 接口入参
   * @param keyList 集电线路总值计算需要的code
   * @returns {Promise<{comLoading: boolean}>}
   */
  getDeptList = async (
    params = {},
    keyList = [
      { key: 'daily_power1', name: '容量', unit: 'MW' },
      { key: 'daily_power2', name: '平均风速', unit: 'm/s' },
      { key: 'daily_power3', name: '总有功', unit: 'MW' },
      { key: 'active_power', name: '日发电量', unit: '万kWh' },
    ],
  ) => {
    this.spinLoading = true;
    this.deptObj = {};
    this.assetObj = {};
    this.activeAsset = null;
    this.eventObj = {};
    this.errorMessage = '';
    let res = await getMatrixData(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      res?.dataList?.forEach(d => {
        const { deptDataList = [], ...rest } = d;
        let obj = [...(this.deptObj[d?.deptNum]?.children || [])],
          line = { ...(this.deptObj[d?.deptNum]?.line || {}) };
        deptDataList?.forEach(s => {
          const { assetNum = '', jiDianXianLu = '', jiDianXianLuDesc = '', eventInfo = [] } =
            s?.deviceData || {};
          // 求所有事件↓↓↓↓↓↓↓↓↓↓
          let eventObj = {};
          eventInfo?.forEach(e => {
            if (this.controlBoothObj[e?.eventType]) this.controlBoothObj[e?.eventType].count += 1;
            else this.controlBoothObj[e?.eventType] = { count: 1 };
            if (this.controlBoothObj[`${e?.deviceType}${e?.eventType}`])
              this.controlBoothObj[`${e?.deviceType}${e?.eventType}`].count += 1;
            else this.controlBoothObj[`${e?.deviceType}${e?.eventType}`] = { count: 1 };

            if (eventObj[e?.eventType]) {
              eventObj[e?.eventType].push(e?.id);
            } else {
              eventObj[e?.eventType] = [e?.id];
            }
            this.eventObj[e?.id] = { ...e };
          });
          // 求所有事件↑↑↑↑↑↑↑↑↑↑
          this.assetObj[assetNum] = {
            ...s,
            ...(s?.deviceData || {}),
            eventObj,
            isShow: true,
            isActive: 1,
          }; // isActive: 0 未选中    1 正常    2 选中
          if (!obj?.includes(assetNum)) obj.push(assetNum || '');
          // 计算总值↓↓↓↓↓↓↓↓↓↓
          let theSum = { ...(line[jiDianXianLu]?.theSum || {}) };
          keyList?.forEach(k => {
            if (theSum[k?.key]) theSum[k?.key].sum += Number(s?.deviceData[k?.key] || 0);
            else
              theSum[k?.key] = {
                sum: Number(s?.deviceData[k?.key] || 0),
                ...k,
              };
          });
          // 计算总值↑↑↑↑↑↑↑↑↑↑
          // 算集电线路↓↓↓↓↓↓↓↓↓↓
          if (line[jiDianXianLu]) {
            line[jiDianXianLu]?.children?.push(assetNum);
            line[jiDianXianLu].theSum = theSum;
          } else {
            line[jiDianXianLu] = {
              name: jiDianXianLuDesc || '',
              theSum,
              isOpen: true,
              key: jiDianXianLu,
              children: [assetNum],
            };
          }
          // 算集电线路↑↑↑↑↑↑↑↑↑↑
        });
        // 算场↓↓↓↓↓↓↓↓↓↓
        if (this.deptObj[d?.deptNum]) {
          this.deptObj[d?.deptNum].children = [...obj];
          this.deptObj[d?.deptNum].line = { ...line };
        } else {
          this.deptObj[d?.deptNum] = {
            ...rest,
            children: [...obj],
            isOpen: true,
            line,
          };
        }
        // 算场↑↑↑↑↑↑↑↑↑↑
      });
    } else {
      this.errorMessage = '请求数据失败';
    }
    this.spinLoading = false;
    return { comLoading: this.spinLoading };
  };

  setEventTreeObj = (obj = {}) => {
    let count = obj?.defaultValue || 0;
    if (obj?.groupCode === 'device') {
      count =
        Object.values(this.assetObj || {})?.filter(v => v?.thirdClass === obj?.businessKey)
          ?.length || count;
    } else if (obj?.groupCode === 'event') {
      count = this.controlBoothObj[obj?.businessKey]?.count || count;
    }
    if (!obj?.leftIcon && !obj?.deptMenuTreeBodyList?.length && obj?.defaultClick) {
      this.setActiveControlInfo(
        {
          key: `${obj?.groupCode || ''}${obj?.businessKey || ''}`,
          value: obj?.businessKey || '',
          unitName: obj?.unitName || '',
        },
        true,
      );
    }

    this.controlBoothObj[obj?.id] = {
      ...obj,
      count,
    };
    obj?.deptMenuTreeBodyList?.forEach(d => {
      if (d?.groupCode === 'device' && !d?.leftIcon && !d?.root && d?.defaultClick) {
        this.setActiveControlInfo({
          key: 'assetShowCode',
          value: d?.businessKey || '',
          unitName: d?.unitName || '',
        });
      }
      this.setEventTreeObj(d);
    });
  };
  getDeptMenuTree = async (params = {}) => {
    this.controlBoothData = []; // 控制台数据
    this.controlBoothObj = {}; // 控制台数据
    this.activeControlInfo = {}; // 选中的控制台数据
    this.defaultActiveControlInfo = {};
    let res = await getDeptMenuTreeData(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      this.controlBoothData = res?.dataList || [];
      res?.dataList?.forEach(d => {
        this.setEventTreeObj(d);
      });
    } else {
      message.error(res?.message || '请求控制台数据失败');
    }
  };

  /**
   * 获取设备状态
   * @param params
   * @returns {Promise<void>}
   */
  getDeviceStatus = async (params = {}) => {
    this.statusObj = { all: {} };
    let res = await getDeviceStatusInfo(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      res?.data?.forEach(d => {
        this.statusObj[d?.deptNum] = {};
        d?.dataList?.forEach(s => {
          let statusObj = {},
            count = 0;
          s?.stateData?.forEach(t => {
            statusObj[t?.status] = { ...t };
            count += t?.count || 0;
          });
          this.statusObj[d?.deptNum][s?.assetType] = { ...s, statusObj, count };
          if (!this.statusObj.all[s?.assetType])
            this.statusObj.all[s?.assetType] = { ...s, statusObj, count };
          else {
            s?.stateData?.forEach(t => {
              this.statusObj.all[s?.assetType].statusObj[t?.status].count += t?.count || 0;
              this.statusObj.all[s?.assetType].count += t?.count || 0;
            });
          }
        });
      });
    } else {
      message.error(res?.message || '请求设备状态数据失败');
    }
    return this.statusObj;
  };
}

// 设置选中的设备
Currency.prototype.setActiveAsset = function(slide = {}) {
  if (this.activeAsset?.assetNum === slide?.assetNum || !slide) this.activeAsset = null;
  else this.activeAsset = { ...slide };
  this.upData();
};

// 设置控制台选中数据
Currency.prototype.setActiveControlInfo = function(obj = {}, init = false) {
  this.activeControlInfo[obj?.key] = obj;
  if (init) {
    this.defaultActiveControlInfo[obj?.key] = obj;
  }
  console.log(this.activeControlInfo, this.defaultActiveControlInfo, 1);
};

Currency.prototype.setState = function(obj = {}) {
  Object.keys(obj || {})?.forEach(o => {
    this[o] = obj[o] || null;
  });
  console.log(this.activeControlInfo, this.defaultActiveControlInfo, 2);
  this.upData();
};

// 通知更新数据
Currency.prototype.upData = function() {
  emitter.emit('onDeptDatas');
};

Currency.prototype.monitorMqtt = function() {
  // 更新数据 TODO
  if (this.isMQTT) return;
  this.times = setTimeout(() => {
    this.isMQTT = true;
    this.upData();
    clearTimeout(this.times);
    this.times = null;
  }, 500);
};

Currency.prototype.destroy = function() {
  this.spinLoading = true;
  this.errorMessage = '';
  this.deptObj = {}; // 场集合
  this.assetObj = {}; // 设备集合
  this.eventObj = {}; // 事件集合
  this.statusObj = {}; // 设备状态集合
  this.controlBoothData = []; // 控制台数据
  this.controlBoothObj = {}; // 控制台数据
  this.activeAsset = null; // 选中的设备
  this.activeControlInfo = {};
  this.defaultActiveControlInfo = {};
  this.times = null;
  this.isMQTT = false;

  clearTimeout(this.times);
};

Currency.getInstance = (function() {
  let instance;
  return function() {
    instance = instance ? instance : new Currency();
    return instance;
  };
})();

export const currency = Currency.getInstance();
