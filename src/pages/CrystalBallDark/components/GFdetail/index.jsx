import React, { Component } from 'react';
import styles from './index.less';
import { Spin } from 'antd';
import { getNBQWindowMessage, getAssetsWindowMessage } from '@/services/crystalball';
import { HttpCode } from '#/utils/contacts';
import assetModal from '../../components/AssetModal';
import { GF_msg, GF_data } from '../../helper.js';
import Progress from '../Progress';
import { LeftOutlined, RightOutlined } from '#/utils/antdIcons';
import PropTypes from 'prop-types';

class GFdetail extends Component {
  constructor() {
    super();
    this.state = {
      loading: false,
    };
  }
  _onCellCompents(item) {
    let { nodeDetailData } = this.props.state;
    return (
      <div key={item.type}>
        <p>{item.name}</p>
        <span>{nodeDetailData.assetsBody[item.type] || '-'}</span>
      </div>
    );
  }
  _gfDetail(item) {
    let { nodeDetailData } = this.props.state;
    return (
      <div key={item.type}>
        <p>{item.name}</p>
        <div className={styles.name_progress}>
          {item.ifProgress ? (
            <Progress
              img={item.img}
              nowdata={nodeDetailData[item.type] != null ? nodeDetailData[item.type] : 0}
              type={item.type}
            />
          ) : (
            ''
          )}
        </div>
        <span>{nodeDetailData[item.type] != null ? nodeDetailData[item.type] : '-'}</span>
      </div>
    );
  }
  _onShowAssetMessageModal = async (isMonitor, assetNum) => {
    let { nodeDetailData } = this.props.state;
    this.setState({
      loading: true,
    });
    let res;
    if (isMonitor) {
      let messageRes = await getNBQWindowMessage({
        assetNum,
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
        assetNumList: [assetNum],
        menuCode: 'PVMonitor',
      });
    }
    if (res && res.statusCode === HttpCode.SUCCESS) {
      const result = this._onHandleModelData(isMonitor, res);
      assetModal.show(result, nodeDetailData.pvAssetName);
      this.setState({
        loading: false,
      });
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
  _backHandler() {
    this.props.back({
      showNode: false,
    });
  }
  _nodeState() {
    let { nodeState } = this.props.state;
    switch (nodeState) {
      case 'run':
        return <h3 style={{ background: '#219653' }}>发电</h3>;
      case 'fault':
        return <h3 style={{ background: '#EB5757' }}>告警</h3>;
      case 'shutDown':
        return <h3 style={{ background: '#F2994A' }}>计划停机</h3>;
      case 'standby':
        return <h3 style={{ background: '#A57CDB' }}>待机</h3>;
      case 'comloss':
        return <h3 style={{ background: '#BDBDBD' }}>通讯中断</h3>;
    }
  }
  render() {
    let { nodeState, nodeDetailData, assetNum } = this.props.state;
    let { loading } = this.state;
    return (
      <div className={styles.GFdetail}>
        <div className={styles.GFdetail_head}>
          <div style={{ cursor: 'pointer' }} onClick={this._backHandler.bind(this)}>
            <LeftOutlined style={{ fontSize: '13px', marginTop: '12px' }} />
            <span style={{ marginLeft: '20px', fontSize: '14px', color: `rgba(255,255,255,0.65)` }}>
              返回上一级
            </span>
          </div>
        </div>
        <div className={styles.GFdetail_detail}>
          <div className={styles.GFdetail_detail_head}>
            <h2>{nodeDetailData.pvAssetName}</h2>
            {this._nodeState.call(this)}
          </div>

          {GF_data.map((item) => {
            return this._gfDetail(item);
          })}
        </div>
        <div className={styles.GFdetail_warn}>
          <div className={styles.GFdetail_warn_head}>
            <h2>告警信息</h2>
            <h3>{/* 查看历史信息 */}</h3>
          </div>
          {nodeState === 'fault' ? (
            <div className={styles.GFdetail_warn_body}>
              <div className={styles.Normal_content}>
                <div className={styles.Normal_content_head}>
                  <h2>
                    {nodeDetailData
                      ? nodeDetailData?.errorMessageBody?.errorMessage
                        ? nodeDetailData?.errorMessageBody?.messageTime
                        : '暂无信息'
                      : '暂无信息'}
                  </h2>
                  <h3>事故告警</h3>
                </div>
                <div className={styles.Normal_content_body}>
                  <div className={styles.Normal_content_body1}>
                    {/* {nodeDetailData.errorMessageBody.errorMessage} */}
                    {nodeDetailData
                      ? nodeDetailData?.errorMessageBody?.messageTime
                        ? nodeDetailData?.errorMessageBody?.errorMessage
                        : '暂无信息'
                      : '暂无信息'}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            ''
          )}
        </div>
        <Spin spinning={loading}>
          <div className={styles.GFdetail_money}>
            <div className={styles.GFdetail_money_head}>
              <h2>资产信息</h2>
              <RightOutlined
                style={{ fontSize: '13px' }}
                onClick={() => this._onShowAssetMessageModal(false, assetNum)}
              />
            </div>
            <div className={styles.GFdetail_money_body}>
              {GF_msg.map((item) => {
                return this._onCellCompents(item);
              })}
            </div>
          </div>
        </Spin>
      </div>
    );
  }
}

GFdetail.propTypes = {
  state: PropTypes.object,
  back: PropTypes.func,
};

export default GFdetail;
