import React, { Component } from 'react';
import styles from './index.less';
import Echarts_power from '../components/Echarts_power';
import { Spin } from 'antd';
import { getAuthorization } from '#/utils/authority';
import { ALL_msg } from '../helper.js';
import { HttpCode } from '#/utils/contacts';
import meteorologicalModal from '../components/MeteorologicalModal';
import WeatherEchart from './weatherEchart';
import {
  getNBQWindowMessage,
  getAssetsWindowMessage,
  getWeatherInfo,
} from '@/services/crystalball';
import { RightOutlined } from '#/utils/antdIcons';
import assetModal from '../components/AssetModal';
import Progress from '../components/Progress/index.jsx';
import { WEATHER_msg } from '../helper';
import PropTypes from 'prop-types';

export default class Message extends Component {
  constructor() {
    super();
    this.state = {
      weatherLoading: false,
    };
  }
  _onShowMeteorologicalMessage = async () => {
    let { simpleWeatherBody } = this.props.messageData.messageData;
    let { nowTime, menuDefault } = this.props.messageData;
    let weatherData = '';
    if (simpleWeatherBody) {
      weatherData = simpleWeatherBody;
    }
    var res = '';
    if (menuDefault) {
      this.setState({ weatherLoading: true });
      res = await getWeatherInfo(menuDefault);
    }
    if (res && res.statusCode === HttpCode.SUCCESS) {
      res.table = [
        {
          img: 'windSpeed',
          title: '风速',
          value: res?.data?.windSpeed || '-111',
          unit: 'm/s',
        },
        {
          img: 'windDirection',
          title: '风向',
          value: res?.data?.windDirection || '-',
          unit: '°',
        },
        {
          img: 'temperature',
          title: '体感温度',
          value: res?.data?.somatosensoryTemperature || '-',
          unit: '℃',
        },
        {
          img: 'ultraviolet',
          title: '紫外线强度',
          value: res?.data?.intensityOfUV || '-',
          unit: 'UV',
        },
        {
          img: 'visibility',
          title: '能见度',
          value: res?.data?.visibility || '-',
          unit: 'km',
        },
        {
          img: 'pressure',
          title: '气压',
          value: res?.data?.airPressure || '-',
          unit: 'hPa',
        },
        {
          img: 'precipitation',
          title: '过去一小时降水量',
          value: res?.data?.pastHourRainfall || '-',
          unit: 'mm',
        },
        {
          img: 'cloud',
          title: '云量',
          value: res?.data?.cloudiness || '-',
          unit: '',
        },
        {
          img: 'sunHeight',
          title: '太阳高角度',
          value: res?.data?.solarElevationAngle || '-',
          unit: '°',
        },
        {
          img: 'sunPosition',
          title: '太阳方位角',
          value: res?.data?.solarAzimuthAngle || '-',
          unit: '°',
        },
        {
          img: 'hourAngle',
          title: '时角',
          value: res?.data?.timeAngle || '-',
          unit: '°',
        },
      ];
      this.setState({
        weatherLoading: false,
      });
      meteorologicalModal.show(res, weatherData, nowTime);
    }
  };
  _onShowAssetMessageModal = async (isMonitor) => {
    let res;
    if (isMonitor) {
      let messageRes = await getNBQWindowMessage({
        assetNum: '4',
        deptNum: '1',
        menuCode: 'PVMonitor',
        thirdClass: 'E02I1',
      });
      let assetRes = await getAssetsWindowMessage({
        modularCode: 'secondPageAssetRealTimeData',
        assetNumList: [assetNum],
        menuCode: 'PVMonitor',
      });

      let assetObj = {},
        messageObj = {};
      messageRes?.dataList &&
        messageRes?.dataList[0]?.data?.forEach((d) => {
          messageObj[`${d?.deviceData?.assetName}电流`] = d?.deviceData?.DC;
          messageObj[`${d?.deviceData?.assetName}电压`] = d?.deviceData?.DV;
        });
      assetRes?.dataList &&
        assetRes?.dataList[0]?.deptDataList?.forEach((d) => {
          if (d?.display) assetObj[d?.name] = d?.value;
        });
      res = {
        zcMonitorMessage: messageObj,
        assetMonitorMessage: assetObj,
        statusCode: '1000',
      };
    } else {
      res = await getAssetsWindowMessage({
        modularCode: 'E02I1secondPageAssetMessage',
        assetNumList: ['4'],
        menuCode: 'PVMonitor',
      });
    }
    if (res && res.statusCode === HttpCode.SUCCESS) {
      const result = this._onHandleModelData(isMonitor, res);
      assetModal.show(result);
    }
  };
  _onHandleModelData = (isMonitorData, data) => {
    let result = {
      title: data.assetName || '',
      isShowBlock: isMonitorData,
    };
    if (isMonitorData) {
      result.child = [
        { title: '设备监测数据', icon: 'equipmentMonitor', data: data.assetMonitorMessage || {} },
        { title: '组串监测数据', icon: 'groupString', data: data.zcMonitorMessage || {} },
      ];
    } else {
      let obj = {};
      data?.dataList &&
        data?.dataList[0]?.deptDataList?.forEach((d) => {
          obj[d?.label] = d?.value;
        });
      result.child = [
        {
          title: '设备基本信息',
          icon: 'basicMsg',
          data: {
            设备编码: obj?.assetnum || '-',
            设备大类: obj?.bigclass || '-',
            设备名称: obj?.descdescription || '-',
            设备中类: obj?.midclass || '-',
            设备型号: obj?.unittype || '-',
            设备小类: obj?.smaclass || '-',
            出厂日期: obj?.productTime || '-',
            搬运日期: obj?.prodata || '-',
            生产厂家: obj?.manufacturer || '-',
            间隔单元: obj?.unit || '-',
            出厂编号: obj?.nccbh || '-',
          },
        },
        { title: '设备专有参数', icon: 'properParams', data: data.properParams || {} },
      ];
    }
    return result;
  };

  _onJump = () => {
    const token = getAuthorization();
    window.open('http://trbi.goldwind.com.cn:8080/WebMaster?key=' + token + '&token=""');
  };

  render() {
    let {
      dailyEnergy,
      radiation,
      // powerCurve,
      loadCure,
      simpleWeatherBody,
      dataDeptBody,
    } = this.props.messageData.messageData;
    let { weatherLoading } = this.state;
    let { nowTime } = this.props.messageData;
    let // nowPower = '-',
      // nowLight = '-',
      // timeHourList = [],
      // powerList = [],
      // radiationList = [],
      weatherData = {},
      DeptBody = {},
      id = 'son_message';
    if (simpleWeatherBody) {
      weatherData = simpleWeatherBody;
    }
    if (DeptBody) {
      DeptBody = dataDeptBody;
    }
    // if (powerCurve) {
    //   nowPower = powerCurve.powerList ? powerCurve.powerList[powerCurve.powerList.length - 1] : '-';
    //   nowLight = powerCurve.radiationList
    //     ? powerCurve.radiationList[powerCurve.radiationList.length - 1]
    //     : '-';
    //   timeHourList = powerCurve.timeHourList;
    //   powerList = powerCurve.powerList;
    //   radiationList = powerCurve.radiationList;
    // }

    return (
      <div className={styles.Message}>
        <div className={styles.message_content}>
          <div className={styles.message_head}>
            <div className={styles.message_head1}>
              <h2>电量信息</h2>
            </div>
            <div className={styles.message_head2}>
              <div className={styles.message_head2_name}>
                <div>日发电量(万kWh)</div>
                <div>总辐射量(MJ/m²)</div>
              </div>
              <div className={styles.message_head2_num}>
                <div>{dailyEnergy ? dailyEnergy : '-'}</div>
                <div>{radiation ? radiation : '-'}</div>
              </div>
            </div>
          </div>
          <div className={styles.message_body}>
            {ALL_msg.map((item) => {
              return (
                <div key={item.name}>
                  <div>{item.name}</div>
                  <div className={styles.name_progress}>
                    {item.ifProgress ? (
                      <Progress
                        img={item.img}
                        nowdata={
                          this.props.messageData.messageData[item.type]?.value
                            ? this.props.messageData.messageData[item.type]?.value
                            : 0
                        }
                        type={item.type}
                      />
                    ) : (
                      ''
                    )}
                  </div>
                  <p>
                    {this.props.messageData.messageData[item.type]?.value
                      ? this.props.messageData.messageData[item.type]?.value
                      : '-'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
        {loadCure ? (
          <div className={styles.message_power}>
            <h2>功率曲线</h2>
            <div className={styles.message_power_title}>
              {loadCure?.nowNodeList?.map((n, i) => {
                return (
                  <div key={i} className={styles.mpt_slide}>
                    <div>
                      {n?.name || ''}({n?.unitName || ''})
                    </div>
                    <h2 style={{ color: n?.curveStyle?.color }}>
                      {n?.value || 0.0}
                      {/*n?.key === 'total_active_power' ? (n?.val*1000).toFixed(2) :*/}
                    </h2>
                  </div>
                );
              })}
            </div>
            <div className={styles.message_power_echarts}>
              <Echarts_power data={{ loadCure }} />
            </div>
          </div>
        ) : null}
        <Spin spinning={weatherLoading}>
          <div className={styles.weather}>
            <div className={styles.weather_head}>
              <h2>气象信息</h2>

              <RightOutlined
                onClick={this._onShowMeteorologicalMessage}
                style={{ marginTop: '6px' }}
              />
              <h3>太阳轨迹</h3>
            </div>

            <div className={styles.weather_echarts}>
              <WeatherEchart weatherData={{ weatherData, nowTime, id }} />
            </div>
            <div className={styles.weather_msg}>
              {WEATHER_msg.map((item) => {
                return (
                  <div key={item.name}>
                    <div>{item.name}</div>
                    <p>{weatherData[item.type] ? weatherData[item.type] : '-'}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </Spin>
        <div className={styles.gc_msg}>
          <h2>场站信息</h2>
          <div className={styles.gc_msg_body}>
            <div className={styles.zj_num}>
              <div>
                <span>装机容量(MW)</span>
              </div>
              <h3>{DeptBody ? (DeptBody.assetCount != null ? DeptBody.assetCount : '-') : '-'}</h3>
            </div>
            <div className={styles.zc_num}>
              <div>
                <span>组串数量(个)</span>
              </div>
              <h3>{DeptBody ? (DeptBody.pvNum != null ? DeptBody.pvNum : '-') : '-'}</h3>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
Message.propTypes = {
  messageData: PropTypes.object,
};
