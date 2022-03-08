import _ from 'lodash';
import { MATRIX_FAN_EVENTINFO, MQTT_ENUM } from './TRDraught/helper';
import { STATIC_PARAMS } from '@/pages/Centralized/helper';

class Draught {
  constructor() {
    this.dataObj = new window.Map(); //初始化数据结构体
    this.rectangleList = []; //第一种列席结构数据
    this.filterRectangleList = []; //过滤第一种列席结构数据
    this.lineList = []; //第二种列席结构数据
    this.filterLineList = []; //过滤第二种列席结构数据
    this.quantumObj = {}; //所有数据的数量计算
    this._AttributeArray_ = []; //要计算的属性值数组
    this.filterArr = []; //存储筛选条件
    this.reactSize = {}; //存储宽高大小
    this.clickAsset = '';
    this.spinLoding = true; //是否显示loading
  }
  _onChangeNumber = (type) => {
    if (!type) return;
    if (this.quantumObj[type]) {
      this.quantumObj[type] += 1;
    } else {
      this.quantumObj[type] = 1;
    }
  };

  _onCompute = (tObj, m, keyArray, isAdd = true) => {
    let obj = { ...tObj };
    _.forEach(keyArray, (n) => {
      if (!m[n]) return;
      if (obj[n]) {
        if (isAdd) {
          obj[n] += Number(m[n]);
        } else {
          obj[n] -= Number(m[n]);
        }
      } else {
        if (isAdd) {
          obj[n] = Number(m[n]);
        }
      }
    });
    return obj;
  };
}

Draught.getInstance = (function () {
  let instance;
  return function () {
    instance = instance ? instance : new Draught();
    return instance;
  };
})();

Draught.prototype.clear = function () {
  //清空方法
  this.dataObj.clear();
  this.rectangleList = [];
  this.filterRectangleList = [];
  this.quantumObj = {};
  this.lineList = [];
  this.filterLineList = [];
  this.filterArr = [];
  this._AttributeArray_ = [];
  this.reactSize = {};
  this.type = '';
  this.filterStr = '';
  this.clickAsset = '';
  this.spinLoding = true;
};

Draught.prototype.onEventSort = function (_arr) {
  //将事件排序方法
  const _sortArr = (_arr || []).sort((a, b) => {
    return b.createAt - a.createAt;
  });
  return _sortArr;
};

Draught.prototype.onLoading = function (bool, callBack) {
  this.spinLoding = bool;
  callBack && callBack();
};

Draught.prototype.onIconSort = function (_arr) {
  //将iconEvent排序
  const _sortArr = (_arr || []).sort((a, b) => {
    return MATRIX_FAN_EVENTINFO.indexOf(a) - MATRIX_FAN_EVENTINFO.indexOf(b);
  });
  return _sortArr;
};

Draught.prototype.refreshData = function (_data, callBack) {
  this.quantumObj = {};
  this.dataObj.clear();
  const fistItem = _data.length ? _.head(_data) : {};
  let modelInfo = {};
  //获取属性展示
  if (fistItem?.modelInfo) {
    _.forEach(fistItem?.modelInfo, (n) => {
      modelInfo[n.key] = { ...(n || {}) };
    });
  }
  const tempObj = {}; //线路临时对象存储

  //循环获取数据
  _.forEach(_data, (m) => {
    if (m.deviceData?.assetNum) {
      this._onChangeNumber(m.deviceData?.state); //计算风机状态维度下的数量
      let array =
        m.deviceData?.eventInfo?.map((n) => {
          //获取单个风机有哪些事件类型
          this._onChangeNumber(n.eventType); //计算风机事件维度下的数量
          return n.eventType;
        }) || [];
      //存储风机的数据到Map对象中
      const _eventInfo = m.deviceData?.eventInfo;
      if (_eventInfo?.length) {
        //判断是否有事件数组
        this.dataObj.set(m.deviceData?.assetNum, {
          ...m.deviceData,
          eventInfo: this.onEventSort(_eventInfo),
          type: m.type,
          modelInfo: { ...modelInfo },
          iconEvent: this.onIconSort(_.uniq(array)),
        });
      } else {
        this.dataObj.set(m.deviceData?.assetNum, {
          ...m.deviceData,
          type: m.type,
          modelInfo: { ...modelInfo },
          iconEvent: this.onIconSort(_.uniq(array)),
        });
      }

      if (m.deviceData?.jiDianXianLu) {
        const { jiDianXianLu, jiDianXianLuDesc, assetNum } = m.deviceData;
        if (tempObj[jiDianXianLu]) {
          //存储线路模式下风机展示结构
          let child = tempObj[jiDianXianLu].children;
          child.push(assetNum);
          tempObj[jiDianXianLu] = { ...tempObj[jiDianXianLu], children: child };
          this.quantumObj[jiDianXianLu] = {
            ...this._onCompute(this.quantumObj[jiDianXianLu], m.deviceData, this._AttributeArray_),
          };
        } else {
          this.quantumObj[jiDianXianLu] = {
            ...this._onCompute({}, m.deviceData, this._AttributeArray_),
          };
          tempObj[jiDianXianLu] = {
            type: jiDianXianLu,
            attribute: Object.keys(modelInfo)
              .filter((n) => n !== 'name')
              .map((m1) => {
                return { ...modelInfo[m1], type: m1 };
              })
              .sort((a, b) => a.sort > b.sort),
            name: jiDianXianLuDesc,
            children: [assetNum],
          };
        }
      }
    }
  });

  this.filterStructure(this.type, this.filterArr);
  callBack && callBack();
};

Draught.prototype.initDate = function (_data) {
  //存储数据
  const fistItem = _data.length ? _.head(_data) : {};
  let modelInfo = {};
  //获取属性展示
  if (fistItem?.modelInfo) {
    _.forEach(fistItem?.modelInfo, (n) => {
      modelInfo[n.key] = { ...(n || {}) };
    });
  }
  const tempObj = {}; //线路临时对象存储
  let SORT_ARRAY = [],
    sortArr = [];
  this._AttributeArray_ = Object.keys(modelInfo).filter((n) => n !== 'name'); //线路模式下每条线的数据
  this._AttributeArray_.push('eDingGongLv');
  //循环获取数据
  //
  _.forEach(_data, (m) => {
    sortArr.push({
      sortedValue: m?.deviceData?.sortedValue || 1,
      jiDianXianLu: m?.deviceData?.jiDianXianLu || 'I',
    });
    if (m.deviceData?.assetNum) {
      this._onChangeNumber(m.deviceData?.state); //计算风机状态维度下的数量
      let array =
        m.deviceData?.eventInfo?.map((n) => {
          //获取单个风机有哪些事件类型
          this._onChangeNumber(n.eventType); //计算风机事件维度下的数量
          return n.eventType;
        }) || [];
      //存储风机的数据到Map对象中
      const _eventInfo = m.deviceData?.eventInfo;
      if (_eventInfo?.length) {
        //判断是否有事件数组
        this.dataObj.set(m.deviceData?.assetNum, {
          ...m.deviceData,
          eventInfo: this.onEventSort(_eventInfo),
          type: m.type,
          modelInfo: { ...modelInfo },
          iconEvent: this.onIconSort(_.uniq(array)),
        });
      } else {
        this.dataObj.set(m.deviceData?.assetNum, {
          ...m.deviceData,
          type: m.type,
          modelInfo: { ...modelInfo },
          iconEvent: this.onIconSort(_.uniq(array)),
        });
      }
      this.rectangleList.push(m.deviceData?.assetNum); //存储矩阵模式下风机结构
      this.filterRectangleList.push(m.deviceData?.assetNum); //存储矩阵模式下风机结构到过滤对象中
      if (m.deviceData?.jiDianXianLu) {
        const { jiDianXianLu, jiDianXianLuDesc, assetNum } = m.deviceData;
        if (tempObj[jiDianXianLu]) {
          //存储线路模式下风机展示结构
          let child = tempObj[jiDianXianLu].children;
          child.push(assetNum);
          tempObj[jiDianXianLu] = { ...tempObj[jiDianXianLu], children: child };
          this.quantumObj[jiDianXianLu] = {
            ...this._onCompute(this.quantumObj[jiDianXianLu], m.deviceData, this._AttributeArray_),
          };
        } else {
          this.quantumObj[jiDianXianLu] = {
            ...this._onCompute({}, m.deviceData, this._AttributeArray_),
          };
          tempObj[jiDianXianLu] = {
            type: jiDianXianLu,
            attribute: Object.keys(modelInfo)
              .filter((n) => n !== 'name')
              .map((m1) => {
                return { ...modelInfo[m1], type: m1 };
              })
              .sort((a, b) => a.sort > b.sort),
            name: jiDianXianLuDesc,
            children: [assetNum],
          };
        }
      }
    }
  });
  sortArr
    .sort((a, b) => a?.sortedValue - b?.sortedValue)
    .map((m) => {
      if (!SORT_ARRAY.includes(m?.jiDianXianLu)) {
        SORT_ARRAY.push(m?.jiDianXianLu);
      }
    });
  this.lineList = SORT_ARRAY.map((n) => tempObj[n] || {});
  this.filterLineList = SORT_ARRAY.map((n) => tempObj[n] || {});
};

/**
 * 过滤显示结构
 * @param viewType
 * @param type
 * @param filterArr
 */
Draught.prototype.filterStructure = function (type, filterArr) {
  this.type = type;
  const filterStr = filterArr[0];
  this.filterArr = [...filterArr];
  if (filterStr) {
    this.filterRectangleList = this.rectangleList.filter((m) => {
      const itemData = this.dataObj.get(m);
      return type === 'state'
        ? itemData.state === filterStr
        : itemData.iconEvent.includes(filterStr);
    });
    this.filterLineList = this.lineList.map((n) => {
      let arr = n?.children?.filter((m) => {
        const itemData = this.dataObj.get(m);
        return type === 'state'
          ? itemData.state === filterStr
          : itemData.iconEvent.includes(filterStr);
      });
      return { ...n, children: arr };
    });
  } else {
    this.filterRectangleList = [...this.rectangleList];
    this.filterLineList = [...this.lineList];
  }
};
Draught.prototype.onChangeSize = function (size) {
  this.reactSize = { ...size };
};

Draught.prototype.dataObjChange = function (tempObj) {
  //修改结构体
  Object.keys(tempObj).forEach((m) => {
    let assObj = this.dataObj.get(m);
    if (assObj) {
      this.dataObj.set(m, { ...assObj, ...tempObj[m] });
    }
  });
};

Draught.prototype.onMqttChange = function (_data, key, callBack) {
  //接收mqtt
  if (key === `FanMatrix${MQTT_ENUM.MQTT_EVENT}`) {
    //mqtt事件的
    const filterArray = _data?.data.filter((m) => ['generate'].includes(m.deviceType));
    _.forEach(filterArray, (val) => {
      let tempObj = {};
      const originItem = this.dataObj.get(val?.assetNum);
      if (originItem) {
        tempObj = { ...originItem };
        const hasIcon = (tempObj?.iconEvent || []).includes(val?.eventType);
        const hasEvent = (tempObj?.eventInfo || []).filter((m) => m.id === val?.id).length > 0;
        if (val?.eventState === 'notEliminated') {
          //添加操作
          !hasIcon && (tempObj.iconEvent = [...(tempObj?.iconEvent || []), val.eventType]); //不存在添加
          if (hasEvent) {
            //存在更新数据
            tempObj.eventInfo = (tempObj?.eventInfo || []).map((m) => {
              if (m.id === val.id) {
                return { ...m, ...val };
              }
              return m;
            });
          } else {
            this.quantumObj[val?.eventType] = (this.quantumObj[val?.eventType] || 0) + 1; //新增数量加1
            tempObj.eventInfo = [...(tempObj?.eventInfo || []), { ...val }];
          }
        } else {
          //删除操作
          this.quantumObj[val?.eventType] = (this.quantumObj[val?.eventType] || 1) - 1;
          hasEvent &&
            (tempObj.eventInfo = (tempObj?.eventInfo || []).filter((n) => n.id !== val.id)); //存在删除
          hasIcon && (tempObj.iconEvent = [...new Set(tempObj?.eventInfo.map((v) => v.eventType))]); //存在删除
        }
        tempObj.eventInfo = this.onEventSort(tempObj.eventInfo);
        tempObj.iconEvent = this.onIconSort(tempObj.iconEvent);
        if (val?.deviceType === STATIC_PARAMS.STATIC_GENERATE) {
          this.dataObj.set(val.assetNum, { ...tempObj });
        }
      }
    });
    if (filterArray.length > 0) {
      this.filterStructure(this.type, this.filterArr);
    }
  } else if (key === `FanMatrix${MQTT_ENUM.MQTT_EVENT_SCHEDULE}`) {
    //五个点的
    const itemData = { ...this.dataObj.get(_data?.assetNum) };
    itemData.eventInfo = itemData?.eventInfo.map((val) => {
      if (val?.id === _data?.eventInfoId) {
        return { ...val, ..._data };
      }
      return val;
    });
    this.dataObj.set(_data.assetNum, { ...itemData });
  } else if (key === `FanMatrix${MQTT_ENUM.MQTT_INDEXFANMESSAGE}`) {
    let tempObj = {};
    _.forEach(_data.data || [], (f) => {
      if (this.dataObj.get(f?.assetNum)) {
        const itemData = this.dataObj.get(f?.assetNum);
        if (this.quantumObj[itemData?.jiDianXianLu]) {
          const _sum =
            Number(this.quantumObj[itemData?.jiDianXianLu][f?.code] || 0) -
            Number(itemData[f?.code] || 0) +
            Number(f?.val); //计算平均值
          this.quantumObj[itemData?.jiDianXianLu][f?.code] = _sum;
          if (f?.assetNum && f?.code) {
            let tem = {};
            tem[f.code] = f.val;
            tempObj[f.assetNum] = { ...(tempObj[f.assetNum] || {}), ...tem };
          }
        }
      }
    });
    Object.keys(tempObj).length && this.dataObjChange(tempObj);
  } else if (key === `FanMatrix${MQTT_ENUM.MQTT_ENUM_GOPERATIONINDEXEN}`) {
    //每个风机的状态mqtt
    const filterArray = _data.data;
    let isNeedFilter = false;
    if (filterArray.length) {
      _.forEach(_data.data, (item) => {
        let obj = { [item.code]: item.val };
        const originItem = this.dataObj.get(item?.assetNum);
        if (item.code === 'state') {
          if (originItem?.state && originItem?.state !== item.val) {
            isNeedFilter = true;
            this.quantumObj[originItem?.state] = Math.max(
              0,
              (this.quantumObj[originItem?.state] || 0) - 1,
            );
            this.quantumObj[item.val] = (this.quantumObj[item.val] || 0) + 1;
          }
        }
        this.dataObj.set(item.assetNum, { ...originItem, ...obj });
      });
    }
    if (isNeedFilter) {
      this.filterStructure(this.type, this.filterArr);
    }
  }
  callBack && callBack();
};

export const draught = Draught.getInstance();
