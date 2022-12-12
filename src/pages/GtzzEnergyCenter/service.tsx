// @ts-nocheck
import request from '#/utils/request';
import { HttpCode } from '#/utils/contacts';
import _ from 'lodash';
import moment from 'moment';
import NP from '@/utils/NP';

export async function getDeptInfo(params) {
  return request('/asset-screen/dept/deptInfo', {
    method: 'POST',
    data: { ...params },
  });
}

export async function queryMapPosition(params) {
  return request('/asset-screen/screenLock/query', {
    method: 'GET',
    data: { ...params },
  });
}

const Dept_Map = {
  风电: ['Dept_P_5m', 'Dept_theory_P_5m', 'Dept_wind_speed_5m'],
  光伏: ['Dept_P_5m', 'Dept_Radiation_5m'],
  储能: [],
};

const initObj = (type: string[]) => {
  if (!type.length) {
    return {};
  }
  const obj = {};
  type.forEach((item) => (obj[item] = []));
  return obj;
};

export async function initGetMapData(params?: object) {
  let stationData = [];
  let mapPosition = {};
  const deptNumList = [];
  const resStationData = await getListDataApi(true);
  if (resStationData?.statusCode === HttpCode.SUCCESS) {
    stationData = resStationData.dataList;
    stationData.length &&
      stationData.forEach((item) => {
        deptNumList.push(item.deptNum);
      });
  }
  const resMapPosition = await queryMapPosition();
  const resChartList = await getChartData(
    params?.stationNums?.length ? { deptNum: params.stationNums } : { deptNum: deptNumList },
  );
  if (resMapPosition?.statusCode === HttpCode.SUCCESS) {
    mapPosition = resMapPosition?.data?.farmData;
  }
  const rowObj = {};
  if (resChartList?.statusCode === HttpCode.SUCCESS) {
    const chartList = resChartList?.dataList || [];
    if (chartList.length) {
      chartList.forEach((item, index) => {
        const { deptLoadCurveList, deptMessageNode, deptType } = item;
        const rowData = {};
        deptMessageNode.length && deptMessageNode.forEach((a) => (rowData[a.label] = a.value));
        Object.assign(rowObj, {
          [deptType]: rowData,
        });
        const dataObj = initObj(Dept_Map[deptType]);
        if (deptLoadCurveList?.length) {
          deptLoadCurveList.forEach((c) => {
            const { curve } = c;
            if (Dept_Map[deptType].length) {
              Dept_Map[deptType].forEach((d) => {
                const dataList = _.unionWith(curve[d], _.isEqual);
                if (!rowObj.timeList) {
                  // 时间list
                  Object.assign(rowObj, {
                    timeList: dataList.map((t) => t.title),
                  });
                }
                dataObj[d].push(...dataList);
              });
            }
          });
        }
        Object.assign(rowObj, {
          [index]: dataObj,
        });
      });
    }
  }
  // 总日发电量 总装机容量 累计发电量
  const capacityTotalList = [];
  const productionDayAllList = [];
  const powerList = [];
  const timeList = rowObj.timeList;
  if (!_.isEmpty(rowObj)) {
    Object.keys(rowObj).forEach((item) => {
      if (['风电', '光伏', '储能'].includes(item)) {
        capacityTotalList.push(rowObj[item].contract_capacity || 0);
        productionDayAllList.push(rowObj[item].Dept_power_day || 0);
        powerList.push(rowObj[item].Dept_power || 0);
      }
      if (['0', '1', '2'].includes(item)) {
        const chartObj = rowObj[item];
        Object.keys(chartObj).forEach((c) => {
          const list = chartObj[c];
          const data = [];
          timeList.forEach((ele) => {
            const hasList = list.filter((f) => ele === f.title);
            const sum = _.sumBy(hasList, function (o) {
              return Number(o.value);
            });
            const n = c === 'Dept_wind_speed_5m' ? NP.divide(sum, deptNumList.length) : sum;
            data.push({
              name: moment(Number(ele)).format('YYYY/MM/DD HH:mm'),
              value: [moment(Number(ele)).format('YYYY/MM/DD HH:mm'), NP.round(n, 2)],
            });
          });
          Object.assign(chartObj, {
            [c]: data,
          });
        });
        Object.assign(rowObj, {
          [item]: chartObj,
        });
      }
    });
  }
  return new Promise((resolve) => {
    return resolve({
      statusCode: HttpCode.SUCCESS,
      data: {
        stationData,
        mapPosition,
        mapObj: {
          safeOperationDay: resStationData?.safeOperationDay || 0,
          projectTotal: deptNumList.length,
          capacityTotal: capacityTotalList,
          productionDayAll: productionDayAllList,
          deptPower: {
            all: _.sum(powerList),
            fan: rowObj['风电']?.Dept_power || 0,
            pv: rowObj['光伏']?.Dept_power || 0,
            cn: 0,
          },
          chartMap: {
            '0': rowObj['0'],
            '1': rowObj['1'],
            '2': rowObj['2'],
          },
          lineData: {
            fan: rowObj['风电'],
            pv: rowObj['光伏'],
            cn: rowObj['储能'],
          },
        },
      },
    });
  });
}

export async function setScreenLock(params) {
  const isLockObj = params?.isLock
    ? { method: 'POST', URL: '/asset-screen/screenLock/save' }
    : { method: 'GET', URL: '/asset-screen/screenLock/delete' };
  return request(isLockObj.URL, {
    method: isLockObj.method,
    data: params?.data,
  });
}

export async function getChartData(params) {
  return request('/asset-screen/dept/listCommonBusinessDatas', {
    method: 'POST',
    data: { ...params },
  });
}

export async function getDrawerData(params) {
  return request(`/asset-screen/deptEmissionRecord/getSocialContribution/${params.type}`, {
    method: 'GET',
  });
}

export async function getChartHistoryData(params) {
  return request('/asset-screen/deptEmissionRecord/historyRecord', {
    method: 'POST',
    data: { ...params },
  });
}

export async function exportData(params) {
  return request('/asset-screen/deptEmissionRecord/exportDeptEmissionRecord', {
    method: 'POST',
    data: { ...params },
    responseType: 'blob',
    getResponse: true,
  });
}

export async function getDeptSelect() {
  const res = await request(`/asset-screen/dataMaintenance/getDeptSelect`, {
    method: 'POST',
    data: { type: '' },
  });
  if (res?.statusCode === HttpCode.SUCCESS) {
    const { dataList = [] } = res || {};
    return {
      selectList: dataList,
      statusCode: res?.statusCode,
    };
  }
  return {
    selectList: [],
    statusCode: res?.statusCode,
  };
}
/**
 *数据维护下拉选数据及列表数据
 * @returns
 */
export async function getListDataApi(isMainPage?: boolean) {
  const res = await request(`/asset-screen/dataMaintenance/getDataMaintainList`, {
    method: 'GET',
  });
  let selectList = [];
  if (res?.statusCode === HttpCode.SUCCESS) {
    const { dataList = [], safeOperationDay = 0 } = res?.data || {};
    if (!isMainPage) {
      const selectRes = await getDeptSelect();
      if (res?.statusCode === HttpCode.SUCCESS) {
        selectList = selectRes.selectList;
      }
    }
    return {
      dataList,
      statusCode: res?.statusCode,
      safeOperationDay,
      selectList,
    };
  }
  return {
    dataList: [],
    statusCode: res?.statusCode,
    safeOperationDay: 0,
    selectList,
  };
}

export async function insertOrUpdateDataMaintain(params) {
  return request(`/asset-screen/dataMaintenance/insertOrUpdateDataMaintain`, {
    method: 'POST',
    data: { ...params },
  });
}

export async function deleteDataMaintainById(params) {
  return request(`/asset-screen/dataMaintenance/deleteDataMaintainById/${params.id}`, {
    method: 'GET',
  });
}
