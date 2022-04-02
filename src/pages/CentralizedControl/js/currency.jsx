import {
  getMatrixData,
  getDeviceStatusInfo,
  getDeptMenuTreeData,
  getPVString,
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
    this.defaultActiveControlInfo = {};
  }

  setZuChuanData = (list = [], obj) => {
    list?.forEach((d) => {
      const { dataList = [], deviceData = {}, ...rest } = d;
      const assetNum = d?.assetNum || deviceData?.assetNum;
      if (assetNum) this.assetObj[assetNum] = { ...rest, ...(deviceData || {}) };
      if (dataList?.length) obj[assetNum] = {};
      else obj[assetNum] = assetNum;
      if (dataList?.length) this.setZuChuanData(dataList, obj[assetNum]);
    });
  };
  getDeptZuChuanData = async (params = {}) => {
    this.spinLoading = true;
    this.deptObj = {};
    this.assetObj = {};
    this.activeAsset = null;
    this.eventObj = {};
    this.controlBoothData = []; // 控制台数据
    this.controlBoothObj = {}; // 控制台数据
    this.activeControlInfo = {}; // 选中的控制台数据
    this.defaultActiveControlInfo = {};
    this.errorMessage = '';
    let res = await getPVString(params);

    if (res?.statusCode === HttpCode.SUCCESS) {
      res?.dataList?.forEach((d) => {
        let deptTotalObj = {},
          column = [
            {
              dataIndex: 'title',
              title: '父级设备名称',
              fixed: 'left',
              width: 3,
            },
          ];
        d?.deptTotalValue?.forEach((dt) => (deptTotalObj[dt?.label] = { ...dt }));
        for (let i = 1; i <= d?.indexNum; i++) {
          column.push({
            dataIndex: i,
            title: `组串${i}`,
            width: 1,
          });
        }
        const { dataList = [], ...rest } = d;
        this.deptObj[d?.deptNum] = {
          ...rest,
          childObj: {},
          isOpen: true,
          deptTotalObj,
          column,
        };
        if (dataList?.length) this.setZuChuanData(dataList, this.deptObj[d?.deptNum]?.childObj);
      });
    } else {
      this.errorMessage = '请求数据失败';
    }
    this.spinLoading = false;
    this.upData();
    return { comLoading: this.spinLoading };
  };

  /** TODO keyList
   * 获取场列表
   * @param params 接口入参
   * @param keyList 集电线路总值计算需要的code
   * @returns {Promise<{comLoading: boolean}>}
   */
  getDeptList = async (
    params = {},
    keyList = [
      { label: 'daily_power1', name: '容量', unitName: 'MW' },
      { label: 'WT1', name: '平均风速', unitName: 'm/s' },
      { label: 'WT51', name: '总有功', unitName: 'MW' },
      { label: 'WT3', name: '日发电量', unitName: '万kWh' },
    ],
  ) => {
    this.spinLoading = true;
    this.deptObj = {};
    this.assetObj = {};
    this.activeAsset = null;
    this.eventObj = {};
    this.controlBoothData = []; // 控制台数据
    this.controlBoothObj = {}; // 控制台数据
    this.activeControlInfo = {}; // 选中的控制台数据
    this.defaultActiveControlInfo = {};
    this.errorMessage = '';
    let res = await getMatrixData(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      res?.dataList?.forEach((d) => {
        const { deptDataList = [], deptTotalValue = [], ...rest } = d;
        let obj = [...(this.deptObj[d?.deptNum]?.children || [])],
          line = { ...(this.deptObj[d?.deptNum]?.line || {}) },
          deptTotalObj = {};
        deptTotalValue?.forEach((dt) => (deptTotalObj[dt?.label] = { ...dt }));
        deptDataList?.forEach((s) => {
          const { assetNum = '', jiDianXianLu = '', jiDianXianLuDesc = '', eventInfo = [] } =
            s?.deviceData || {};
          // 求所有事件↓↓↓↓↓↓↓↓↓↓
          let eventObj = {};
          eventInfo?.forEach((e) => {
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
            deptName: d?.deptName || '',
            deptNum: d?.deptNum || '',
          }; // isActive: 0 未选中    1 正常    2 选中
          if (!obj?.includes(assetNum)) obj.push(assetNum || '');
          // 计算总值↓↓↓↓↓↓↓↓↓↓
          let theSum = { ...(line[jiDianXianLu]?.theSum || {}) };
          keyList?.forEach((k) => {
            if (theSum[k?.label]) theSum[k?.label].sum += Number(s?.deviceData[k?.label] || 0);
            else
              theSum[k?.label] = {
                sum: Number(s?.deviceData[k?.label] || 0),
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
            deptTotalObj,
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
    this.upData();
    return { comLoading: this.spinLoading };
  };

  setEventTreeObj = (obj = {}) => {
    const {
      defaultValue,
      label = '',
      groupCode = '',
      defaultClick,
      unitName = '',
      id,
      leftIcon = '',
      parentId,
      deptMenuTreeBodyList = [],
    } = obj;
    let count = defaultValue || 0;
    if (groupCode === 'device') {
      count =
        Object.values(this.assetObj || {})?.filter((v) => v?.thirdClass === label)?.length || count;
    } else if (groupCode === 'event') {
      count = this.controlBoothObj[label]?.count || count;
    }
    if (defaultClick) {
      this.setActiveControlInfo(
        {
          key: id || '',
          value: label || '',
          unitName,
          parentId,
          leftIcon,
          defaultValue,
          deptMenuTreeBodyList,
          groupCode,
        },
        false,
        true,
      );
    }

    this.controlBoothObj[obj?.id] = {
      ...obj,
      count,
    };
    obj?.deptMenuTreeBodyList?.forEach((d) => {
      this.setEventTreeObj(d);
    });
  };
  getDeptMenuTree = async (params = {}) => {
    let res = await getDeptMenuTreeData(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      this.controlBoothData = res?.dataList || [];
      res?.dataList?.forEach((d) => {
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
      res?.dataList?.forEach((d) => {
        this.statusObj[d?.deptNum] = {};
        d?.deptData?.forEach((s) => {
          let statusObj = {},
            count = 0;
          s?.stateData?.forEach((t) => {
            statusObj[t?.status] = { ...t };
            count += t?.count || 0;
          });
          this.statusObj[d?.deptNum][s?.assetType] = { ...s, statusObj, count };
          if (!this.statusObj.all[s?.assetType])
            this.statusObj.all[s?.assetType] = { ...s, statusObj, count };
          else {
            s?.stateData?.forEach((t) => {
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
Currency.prototype.setActiveAsset = function (slide = {}) {
  if (this.activeAsset?.assetNum === slide?.assetNum || !slide) this.activeAsset = null;
  else this.activeAsset = { ...slide };
  this.upData();
};

// 设置控制台选中数据
Currency.prototype.setActiveControlInfo = function (obj = {}, del = false, init = false) {
  if (del) delete this.activeControlInfo[obj?.key];
  else this.activeControlInfo[obj?.key] = obj;
  if (init) this.defaultActiveControlInfo[obj?.key] = obj;
};

Currency.prototype.setState = function (obj = {}) {
  Object.keys(obj || {})?.forEach((o) => {
    this[o] = obj[o] || null;
  });
  this.upData();
};

// 通知更新数据
Currency.prototype.upData = function () {
  emitter.emit('onDeptDatas');
};

Currency.prototype.monitorMqtt = function () {
  // 更新数据 TODO
  if (this.isMQTT) return;
  this.times = setTimeout(() => {
    this.isMQTT = true;
    this.upData();
    clearTimeout(this.times);
    this.times = null;
  }, 500);
};

Currency.prototype.destroy = function () {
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

Currency.getInstance = (function () {
  let instance;
  return function () {
    instance = instance ? instance : new Currency();
    return instance;
  };
})();

export const currency = Currency.getInstance();
