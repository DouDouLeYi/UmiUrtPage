import {
  getMatrixData,
  getDeviceStatusInfo,
  getDeptMenuTreeData,
  getPVString,
} from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import emitter from '#/utils/events';
import message from '#/components/Message';

const deptJDXLCountKeys = [
  { label: 'rated_P', name: '容量', unitName: 'MW', divisor: 1000, toFixed: 100 },
  { label: 'wind_speed', name: '平均风速', unitName: 'm/s', average: true, toFixed: 100 },
  { label: 'P', name: '总有功', unitName: 'MW', divisor: 1000, toFixed: 100 },
  {
    label: 'Production_day',
    name: '日发电量',
    unitName: '万kWh',
    divisor: 10000,
    toFixed: 10000,
  },
];
class Currency {
  constructor() {
    this.spinLoading = true;
    this.mqttConect = false;
    this.times = null;
    this.errorMessage = '';
    this.mqttManageStatusObj = { pushMqttStatusList: {}, pushStatusTotalList: {} };
    this.manageStatusObj = {};
    this.mqttDeptNumList = [];
    this.newControlBoothObj = {}; // 控制台数据
    this.deptObj = {}; // 场集合
    this.assetObj = {}; // 设备集合
    this.eventObj = {}; // 事件集合
    this.showEventObj = {}; // 事件集合
    this.statusObj = { all: {} }; // 设备状态集合
    this.mqttStatusObj = { all: {} };
    this.controlBoothData = []; // 控制台数据
    this.controlBoothObj = {}; // 控制台数据
    this.activeAsset = null; // 选中的设备
    this.activeControlInfo = {}; // 选中的控制台数据
    this.defaultActiveControlInfo = {};
    this.jiDianXianLu = [];
    this.filterCriteriaObj = {}; // 筛选条件
  }

  setZuChuanData = (list = [], obj, children = []) => {
    list?.forEach((d) => {
      const { dataList = [], deviceData = {}, ...rest } = d;
      const assetNum = d?.assetNum || deviceData?.assetNum;
      if (assetNum) this.assetObj[assetNum] = { ...rest, ...(deviceData || {}) };
      if (dataList?.length) obj[assetNum] = {};
      else obj[assetNum] = assetNum;
      if (deviceData?.thirdClass === 'E02L1') {
        children.push(deviceData?.assetNum || '');
      }
      if (dataList?.length) this.setZuChuanData(dataList, obj[assetNum], children);
    });
  };
  getDeptZuChuanData = async (params = {}, isMqtt = false) => {
    const { merge, ...rest } = params;
    if (params?.createTime) this.apiCreateTime = params?.createTime;
    if (!merge) {
      this.spinLoading = true;
      this.mqttConect = true;
      this.errorMessage = '';
      this.showEventObj = {};
      this.activeAsset = null;
      this.mqttDeptNumList = [];
      if (!isMqtt) {
        this.deptObj = {};
        this.assetObj = {};
      }
    }

    this.filterCriteriaObj = {
      stateList: rest?.states || [],
      menuCode: rest?.menuCode || '',
      thirdClassList: [rest?.thirdClassList],
    };
    let res = await getPVString({ ...rest });
    if (this.apiCreateTime > res?.lastTime) return {};
    let deptList = [],
      sizeCount = 0;
    if (res?.statusCode === HttpCode.SUCCESS) {
      sizeCount = res?.total || 0;
      res?.dataList?.forEach((d) => {
        deptList.push(d?.deptNum || '');
        let deptTotalObj = {},
          children = [],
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
          childObj: { column: column },
          children,
          isOpen: true,
          deptTotalObj,
          column,
        };
        if (dataList?.length)
          this.setZuChuanData(dataList, this.deptObj[d?.deptNum]?.childObj, children);
      });
    } else {
      this.errorMessage = '请求数据失败';
    }
    await this.setMqttContentData(isMqtt, deptList);
    this.spinLoading = false;
    this.mqttConect = false;
    this.mqttManageStatusObj = { pushMqttStatusList: {}, pushStatusTotalList: {} };
    this.upData();
    return { comLoading: this.spinLoading, deptShowNumList: deptList, sizeCount };
  };

  setMqttContentData = (isMqtt, deptList = []) => {
    if (isMqtt) {
      this.mqttDeptNumList = [].concat(this.mqttDeptNumList, deptList);
      Object.keys(this.deptObj || {})?.forEach((dk) => {
        if (!this.mqttDeptNumList?.includes(dk)) delete this.deptObj[dk];
      });
      Object.values(this.assetObj || {})?.forEach((sa) => {
        if (!this.mqttDeptNumList?.includes(sa?.deptNum)) delete this.assetObj[sa?.assetNum];
      });
    }
  };

  /**
   * 获取场列表
   * @param params 接口入参
   * @param keyList 集电线路总值计算需要的code
   * @returns {Promise<{comLoading: boolean}>}
   */
  getDeptList = async (params = {}, isMqtt = false, keyList = deptJDXLCountKeys) => {
    const { merge = false, ...rest } = params;
    if (params?.createTime) this.apiCreateTime = params?.createTime;
    if (!merge) {
      this.jiDianXianLu = keyList;
      this.spinLoading = true;
      this.mqttConect = true;
      this.showEventObj = {};
      this.activeAsset = null;
      this.mqttDeptNumList = [];
      if (!isMqtt) {
        this.deptObj = {};
        this.assetObj = {};
      }
      this.errorMessage = '';
    }
    this.filterCriteriaObj = {
      stateList: rest?.stateList || [],
      menuCode: rest?.menuCode || '',
      thirdClassList: rest?.thirdClassList || [],
    };
    let res = await getMatrixData({ ...rest });
    if (this.apiCreateTime > res?.lastTime) return;
    let deptList = [],
      sizeCount = 0;
    if (res?.statusCode === HttpCode.SUCCESS) {
      sizeCount = res?.total || 0;
      let dataObj = this.setInitData(res, keyList, isMqtt);
      this.setInitDataUpdateMqttContentData();
      deptList = dataObj?.deptList || [];
    } else {
      this.errorMessage = '请求数据失败';
    }
    await this.setMqttContentData(isMqtt, deptList);
    this.spinLoading = false;
    this.mqttConect = false;
    this.mqttManageStatusObj = { pushMqttStatusList: {}, pushStatusTotalList: {} };
    this.upData();
    return { comLoading: this.spinLoading, deptShowNumList: deptList, sizeCount };
  };

  setInitData = (res = {}, keyList = [], isMqtt = false, statusList = []) => {
    let deptList = [];
    res?.dataList?.forEach((d) => {
      const { deptDataList = [], deptTotalValue = [], ...rest } = d;
      if (!deptDataList?.length) return;
      deptList.push(d?.deptNum || '');
      let obj = [],
        line = { ...(isMqtt ? {} : this.deptObj[d?.deptNum]?.line || {}) },
        deptTotalObj = {};
      deptTotalValue?.forEach((dt) => (deptTotalObj[dt?.label] = { ...dt }));
      deptDataList?.forEach((s) => {
        const { deviceData = {}, ...assetRest } = s;
        const {
          assetNum = '',
          jiDianXianLu = '',
          jiDianXianLuDesc = '',
          eventInfo = [],
          manageStatus = '',
        } = deviceData || {};
        // 求所有事件↓↓↓↓↓↓↓↓↓↓
        let eventObj = {};
        Object.values(this.controlBoothObj || {})?.forEach((con) => {
          if (con?.groupCode === 'device' && s?.thirdClass === con?.label) {
            this.controlBoothObj[con?.id].count += 1;
          }
        });
        eventInfo?.forEach((e) => {
          Object.values(this.controlBoothObj || {})?.forEach((con) => {
            if (con?.groupCode === 'event') {
              if (
                `${con?.label}${this.controlBoothObj[con?.parentId]?.label}` ===
                `${e?.thirdClass}${e?.workType}`
              ) {
                this.controlBoothObj[con?.id].count += 1;
                this.controlBoothObj[con?.parentId].count += 1;
                if (`${con?.label}fault` === `${e?.thirdClass}${e?.workType}`) {
                  this.controlBoothObj.fault.count += 1;
                }
              } else if (!con?.deptMenuTreeBodyList?.length && con?.label === e?.workType) {
                this.controlBoothObj[con?.id].count += 1;
              }
            }
          });

          if (eventObj[e?.workType]) {
            eventObj[e?.workType].push(e?.id);
          } else {
            eventObj[e?.workType] = [e?.id];
          }
          this.showEventObj[e?.id] = { ...e };
        });
        // 求所有事件↑↑↑↑↑↑↑↑↑↑
        if (assetNum)
          this.assetObj[assetNum] = {
            ...assetRest,
            ...(deviceData || {}),
            eventObj,
            isShow: true,
            isActive: 1,
            deptName: d?.deptName || '',
            deptNum: d?.deptNum || '',
            manageStatus: manageStatus,
          }; // isActive: 0 未选中    1 正常    2 选中
        if (!obj?.includes(assetNum) && (!statusList?.length || statusList?.includes(manageStatus)))
          obj.push(assetNum || '');
        // 计算总值↓↓↓↓↓↓↓↓↓↓
        let theSum = { ...(line[jiDianXianLu]?.theSum || {}) };
        keyList?.forEach((k) => {
          if (theSum[k?.label]) theSum[k?.label].sum += Number(deviceData[k?.label] || 0);
          else
            theSum[k?.label] = {
              sum: Number(deviceData[k?.label] || 0),
              ...k,
            };
        });
        // 计算总值↑↑↑↑↑↑↑↑↑↑
        // 算集电线路↓↓↓↓↓↓↓↓↓↓
        if (jiDianXianLu) {
          if (line[jiDianXianLu]) {
            if (line[jiDianXianLu]?.children?.includes(assetNum)) return;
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
        }
        // 算集电线路↑↑↑↑↑↑↑↑↑↑
      });
      // 算场↓↓↓↓↓↓↓↓↓↓
      if (this.mqttDeptNumList?.includes(d?.deptNum)) {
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
    this.eventObj = { ...this.showEventObj };
    return {
      deptList,
    };
  };

  // 使用 接口请求中 保存的mqtt数据， 修改 请求接口后的数据
  setInitDataUpdateMqttContentData = () => {
    Object.keys(this.mqttManageStatusObj?.pushMqttStatusList || {})?.forEach((a) => {
      const slideAsset = this.mqttManageStatusObj?.pushMqttStatusList[a] || {};
      if (this.assetObj[a]) {
        this.assetObj[a].description = slideAsset?.description || '';
        this.assetObj[a][slideAsset?.label] = slideAsset?.value || '';
        if (this.filterCriteriaObj?.thirdClassList?.includes(slideAsset?.thirdClass)) {
          if (
            this.filterCriteriaObj?.stateList?.length &&
            this.filterCriteriaObj?.stateList?.includes(slideAsset?.value)
          ) {
            if (!this.deptObj?.[slideAsset?.deptNum]?.children?.includes(a))
              this.deptObj?.[slideAsset?.deptNum]?.children?.push(a);
          } else if (
            this.filterCriteriaObj?.stateList?.length &&
            !this.filterCriteriaObj?.stateList?.includes(slideAsset?.value)
          ) {
            this.deptObj[slideAsset?.deptNum].children = this.deptObj?.[
              slideAsset?.deptNum
            ]?.children?.filter((c) =>
              this.filterCriteriaObj?.stateList?.includes(this.assetObj[c]?.manageStatus),
            );
          }
        }
      }
    });
    Object.keys(this.mqttManageStatusObj?.pushStatusTotalList || {})?.forEach((d) => {
      const slideDept = this.mqttManageStatusObj?.pushStatusTotalList[d] || {};
      this.mqttManageStatusData(Object.values(slideDept));
    });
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
    if (defaultClick) {
      const isDefaultClick = Object.values(this.activeControlInfo || {})?.filter(
        (c) => !c?.leftIcon && !c?.deptMenuTreeBodyList?.length && c?.groupCode === 'device',
      )[0];
      if (
        isDefaultClick &&
        !obj?.leftIcon &&
        !obj?.deptMenuTreeBodyList?.length &&
        obj?.groupCode === 'device'
      ) {
        return;
      }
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

    this.newControlBoothObj[obj?.id] = {
      ...obj,
      count: Number(count),
    };
    obj?.deptMenuTreeBodyList?.forEach((d) => {
      this.setEventTreeObj(d);
    });
  };
  getDeptMenuTree = async (params = {}) => {
    this.newControlBoothObj = {}; // 控制台数据
    this.defaultActiveControlInfo = {};
    this.activeControlInfo = {}; // 选中的控制台数据
    let res = await getDeptMenuTreeData(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      this.controlBoothData = res?.dataList || [];
      this.newControlBoothObj.fault = { count: 0 };
      res?.dataList?.forEach((d) => {
        this.setEventTreeObj(d);
      });
    } else {
      message.error(res?.message || '请求控制台数据失败');
    }
    this.controlBoothObj = { ...(this.newControlBoothObj || {}) }; // 控制台数据
  };

  /**
   * 获取设备状态
   * @param params
   * @returns {Promise<void>}
   */
  getDeviceStatus = async (params = {}) => {
    this.mqttStatusObj = { all: {} }; // 设备状态集合
    let res = await getDeviceStatusInfo(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      res?.dataList?.forEach((d) => {
        this.mqttStatusObj[d?.deptNum] = {};
        d?.deptData?.forEach((s) => {
          let statusObj = {},
            count = 0;
          s?.stateData?.forEach((t) => {
            statusObj[t?.manageStatus] = { ...t };
            count += t?.count || 0;
          });
          this.mqttStatusObj[d?.deptNum][s?.assetType] = {
            ...s,
            statusObj: _.cloneDeep(statusObj),
            count,
          };
          if (!this.mqttStatusObj.all[s?.assetType])
            this.mqttStatusObj.all[s?.assetType] = {
              ...s,
              statusObj: _.cloneDeep(statusObj),
              count,
            };
          else {
            s?.stateData?.forEach((t) => {
              this.mqttStatusObj.all[s?.assetType].statusObj[t?.manageStatus].count +=
                t?.count || 0;
              this.mqttStatusObj.all[s?.assetType].count += t?.count || 0;
            });
          }
        });
      });
      this.statusObj = _.cloneDeep(this.mqttStatusObj);
      this.mqttStatusObj = {};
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

// 恢复设备状态
Currency.prototype.initAsset = function () {
  Object.keys(this.assetObj)?.forEach((a) => {
    this.assetObj[a].isShow = true;
    this.assetObj[a].isActive = 1;
  });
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

Currency.prototype.mqttManageStatusData = function (res = []) {
  res?.forEach((tn) => {
    tn?.dataList?.forEach((d) => {
      if (!this.statusObj[tn?.deptNum]?.[tn?.thirdClass]?.statusObj?.[d?.statusCode]) return;
      this.statusObj.all[tn?.thirdClass].statusObj[d?.statusCode].count -=
        this.statusObj[tn?.deptNum][tn?.thirdClass].statusObj[d?.statusCode].count || 0;
      this.statusObj.all[tn?.thirdClass].statusObj[d?.statusCode].count += Number(d?.count || 0);
      this.statusObj[tn?.deptNum][tn?.thirdClass].statusObj[d?.statusCode].count = d?.count || 0;
    });
  });
};
Currency.prototype.mqttAssetMessageData = function (res = []) {
  res?.forEach((n) => {
    this.manageStatusObj[n?.assetNum] = { ...n };
  });
  if (this.manageStatusTime) return;
  this.manageStatusTime = setTimeout(() => {
    Object.values(this.manageStatusObj || {})?.forEach(async (n) => {
      const {
        assetNum = '',
        deptNum = '',
        value = '',
        thirdClass = '',
        description = '',
        label = '',
      } = n || {};
      const msgAssetObj = this.assetObj[assetNum];
      if (
        this.filterCriteriaObj?.thirdClassList?.includes(thirdClass) &&
        this.filterCriteriaObj?.thirdClassList[0] !== 'E02L1'
      ) {
        // 如果没改找到该设备并且是我选中的状态就请求接口
        if (
          !msgAssetObj &&
          (this.filterCriteriaObj?.stateList?.includes(value) ||
            !this.filterCriteriaObj?.stateList?.length)
        ) {
          this.mqttConect = true;
          let res = await getMatrixData({
            deptNumList: [deptNum],
            menuCode: this.filterCriteriaObj?.menuCode || '',
            modularCode: 'assetMatrix',
            thirdClassList: [...(this.filterCriteriaObj?.thirdClassList || [])],
            size: 1,
            currentPage: 1,
          });
          this.deptObj[deptNum] = { ...(this.deptObj[deptNum] || {}) };
          if (!this.deptObj?.[deptNum]?.children?.length) {
            this.deptObj[deptNum].children = [assetNum];
          } else {
            this.deptObj?.[deptNum]?.children.push(assetNum);
          }
          if (res?.statusCode === HttpCode.SUCCESS) {
            this.setInitData(
              res,
              this.jiDianXianLu,
              false,
              this.filterCriteriaObj?.stateList || [],
            );
            this.setInitDataUpdateMqttContentData();
          }
          this.mqttConect = false;
          this.mqttManageStatusObj = { pushMqttStatusList: {}, pushStatusTotalList: {} };
          // 请求接口
        } else if (msgAssetObj) {
          // 如果推送的状态不是我选中的状态，那就从新筛选一遍
          if (
            this.filterCriteriaObj?.stateList?.length &&
            !this.filterCriteriaObj?.stateList?.includes(value)
          ) {
            if (this.activeAsset?.assetNum === assetNum) this.setActiveAsset();
            this.deptObj[deptNum].children = this.deptObj[deptNum]?.children?.filter(
              (dc) => dc !== assetNum,
            );
          } else if (
            !this.filterCriteriaObj?.stateList?.length ||
            this.filterCriteriaObj.stateList?.includes(value)
          ) {
            this.assetObj[assetNum].statusDesc = description || '';
            this.assetObj[assetNum][label] = value || '';
            if (this.deptObj[deptNum].children?.filter((dc) => dc === assetNum)?.length) return;
            // 如果是我选中的状态并且children里不存在就添加
            this.deptObj[deptNum].children.push(assetNum);
          }
        }
      }
    });
    this.manageStatusObj = {};
    clearTimeout(this.manageStatusTime);
    this.manageStatusTime = null;
  }, 500);
};
Currency.prototype.monitorMqtt = function (res = [], topic) {
  if (this.mqttConect) {
    if (topic === 'manageStatus') {
      Object.keys(res)?.forEach((r) => {
        res[r]?.forEach((s) => {
          if (r === 'pushMqttStatusList') {
            this.mqttManageStatusObj[r][s?.assetNum] = { ...s };
          } else {
            if (this.mqttManageStatusObj[r][s?.deptNum]) {
              this.mqttManageStatusObj[r][s?.deptNum][s?.thirdClass] = { ...s };
            } else {
              this.mqttManageStatusObj[r][s?.deptNum] = { [s?.thirdClass]: { ...s } };
            }
          }
        });
      });
    }
    return;
  }
  // 更新数据
  switch (topic) {
    case 'alertMessage': // 事件信息
      res?.forEach((n) => {
        const {
          assetNum = '',
          id = '',
          workType = '',
          thirdClass = '',
          eliminateStatus = '',
          actived = '',
        } = n;
        const isEliminateStatus = eliminateStatus === 'eliminate';
        if (assetNum && this.assetObj[assetNum]) {
          Object.values(this.controlBoothObj)?.forEach((c) => {
            if (workType === 'limitRun' && c?.label === workType) {
              if (this.eventObj[id] && isEliminateStatus && Number(actived)) {
                this.controlBoothObj[c?.id].count -= 1;
              } else if (!this.eventObj[id] && !isEliminateStatus && Number(actived)) {
                this.controlBoothObj[c?.id].count += 1;
              }
            }
            if (c?.label === thirdClass && this.controlBoothObj[c?.parentId]?.label === workType) {
              if (this.eventObj[id] && isEliminateStatus && Number(actived)) {
                this.controlBoothObj[c?.id].count -= 1;
                this.controlBoothObj[c?.parentId].count -= 1;
              } else if (!this.eventObj[id] && !isEliminateStatus && Number(actived)) {
                this.controlBoothObj[c?.id].count += 1;
                this.controlBoothObj[c?.parentId].count += 1;
              }
            }
          });

          if (this.eventObj[id] && isEliminateStatus && Number(actived)) {
            delete this.eventObj[id];
          } else if (!this.eventObj[id] && !isEliminateStatus && Number(actived)) {
            this.eventObj[id] = { ...n };
          }
          if (
            this.assetObj[assetNum]?.eventObj?.[workType]?.includes(id) &&
            isEliminateStatus &&
            Number(actived)
          ) {
            this.assetObj[assetNum].eventObj[workType] = this.assetObj[assetNum].eventObj[
              workType
            ]?.filter((e) => e !== id);
          } else if (
            !this.assetObj[assetNum]?.eventObj?.[workType]?.includes(id) &&
            !isEliminateStatus &&
            Number(actived)
          ) {
            this.assetObj[assetNum]?.eventObj?.[workType]
              ? this.assetObj[assetNum].eventObj[workType].push(id)
              : (this.assetObj[assetNum].eventObj[workType] = [id]);
          }
        }
      });
      break;
    case 'assetMessage': // 其他状态信息
      res?.forEach(async (n) => {
        const { assetNum = '', deptNum = '', label = '', value = '' } = n || {};
        const msgAssetObj = this.assetObj[assetNum];
        // 推送的状态并且是我当前选中的类型
        if (assetNum && msgAssetObj) {
          if (
            msgAssetObj?.jiDianXianLu &&
            this.jiDianXianLu?.filter((j) => j?.label === label)?.length
          ) {
            this.deptObj[msgAssetObj?.deptNum].line[msgAssetObj?.jiDianXianLu].theSum[label].sum -=
              msgAssetObj[label] /
              this.deptObj[msgAssetObj?.deptNum].line[msgAssetObj?.jiDianXianLu].children?.length;
            this.deptObj[msgAssetObj?.deptNum].line[msgAssetObj?.jiDianXianLu].theSum[label].sum +=
              Number(value || 0) /
              this.deptObj[msgAssetObj?.deptNum].line[msgAssetObj?.jiDianXianLu].children?.length;
          }
          this.assetObj[assetNum][label] = value || '';
        } else if (deptNum && this.deptObj[deptNum]) {
          if (!this.deptObj?.[deptNum]?.deptTotalObj?.[label]) return;
          // 场站
          this.deptObj[deptNum].deptTotalObj[label].val = value || '';
        }
      });
      break;
    case 'manageStatus':
      this.mqttManageStatusData(res?.pushStatusTotalList || []);
      this.mqttAssetMessageData(res?.pushMqttStatusList || []);
      break;
  }
  if (this.times) return;
  this.times = setTimeout(() => {
    this.upData();
    clearTimeout(this.times);
    this.times = null;
  }, 500);
};

Currency.prototype.destroy = function () {
  this.spinLoading = true;
  this.mqttConect = false;
  this.errorMessage = '';
  this.mqttManageStatusObj = { pushMqttStatusList: {}, pushStatusTotalList: {} };
  this.deptObj = {}; // 场集合
  this.mqttDeptNumList = [];
  this.newControlBoothObj = {}; // 控制台数据
  this.assetObj = {}; // 设备集合
  this.eventObj = {}; // 事件集合
  this.showEventObj = {}; // 事件集合
  this.statusObj = { all: {} }; // 设备状态集合
  this.mqttStatusObj = { all: {} };
  this.controlBoothData = []; // 控制台数据
  this.controlBoothObj = {}; // 控制台数据
  this.activeAsset = null; // 选中的设备
  this.activeControlInfo = {}; // 选中的控制台数据
  this.defaultActiveControlInfo = {};
  this.jiDianXianLu = [];
  this.filterCriteriaObj = {}; // 筛选条件

  clearTimeout(this.times);
  this.times = null;
};

Currency.getInstance = (function () {
  let instance;
  return function () {
    instance = instance ? instance : new Currency();
    return instance;
  };
})();

export const currency = Currency.getInstance();
