import React, { Component } from 'react';
import styles from './index.less';
import { Spin } from 'antd';
import { getNBQWindowMessage, getAssetsWindowMessage } from '@/services/crystalball';
import { HttpCode } from '#/utils/contacts';
import assetModal from '../../components/AssetModal';
import { HL_data, HL_msg } from '../../helper.js';
import Progress from '../Progress';
import { LeftOutlined, RightOutlined } from '#/utils/antdIcons';
import PropTypes from 'prop-types';
import moment from 'moment';

class NBdetail extends Component {
  constructor() {
    super();
    this.state = {
      zcloading: false,
      sbloading: false,
    };
  }
  _onCellCompents(item, type) {
    let { nodeDetailData } = this.props.state;
    switch (type) {
      case 'HL_data':
        return (
          <div key={item.type}>
            <span>{item.name}</span>
            <div className={styles.name_progress}>
              {item.ifProgress ? (
                <Progress
                  img={item.img}
                  nowdata={nodeDetailData[item.type] ? nodeDetailData[item.type] : 0}
                  type={item.type}
                />
              ) : (
                ''
              )}
            </div>
            <span>{nodeDetailData[item.type] != null ? nodeDetailData[item.type] : '-'}</span>
          </div>
        );
      case 'HL_msg':
        return (
          <div key={item.type}>
            <span>{item.name}</span>
            <span>
              {nodeDetailData.assetsBody[item.type] != null
                ? nodeDetailData.assetsBody[item.type]
                : '-'}
            </span>
          </div>
        );
    }
  }
  _onShowAssetMessageModal = async (isMonitor, assetNum, nodeState) => {
    let { nodeDetailData } = this.props.state;
    let res;
    if (isMonitor) {
      this.setState({
        sbloading: true,
      });
      res = await getNBQWindowMessage({
        assetNum,
        deptNum: '1',
        menuCode: 'PVMonitor',
        thirdClass: 'E02I1',
      });
    } else {
      this.setState({
        zcloading: true,
      });
      res = await getAssetsWindowMessage({
        modularCode: 'E02I1secondPageAssetMessage',
        assetNumList: [assetNum],
        menuCode: 'PVMonitor',
      });
    }
    if (res && res.statusCode === HttpCode.SUCCESS) {
      const result = this._onHandleModelData(isMonitor, res);
      this.setState({
        sbloading: false,
        zcloading: false,
      });
      assetModal.show(result, nodeDetailData.pvAssetName, nodeState, isMonitor);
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
      result.child = [
        {
          title: '设备基本信息',
          icon: 'basicMsg',
          data: {
            设备编码: data.assetNum || '-',
            设备大类: data.bigclass || '-',
            设备名称: data.assetName || '-',
            设备中类: data.midclass || '-',
            设备型号: data.windModle || '-',
            设备小类: data.smaclass || '-',
            出厂日期: data.productTime || '-',
            搬运日期: data.prodata || '-',
            生产厂家: data.manufacturer || '-',
            间隔单元: data.unit || '-',
            出厂编号: data.factoryNumber || '-',
          },
        },
        { title: '设备专有参数', icon: 'properParams', data: data.properParams || {} },
      ];
    }
    return result;
  };
  _backHandler() {
    this.props.back({
      back: false,
    });
  }
  _nodeState() {
    let { nodeState } = this.props.state;
    switch (nodeState) {
      case 0:
        return <h3 style={{ background: '#219653' }}>发电</h3>;
      case 1:
        return <h3 style={{ background: '#EB5757' }}>告警</h3>;
      case 2:
        return <h3 style={{ background: '#F2994A' }}>计划停机</h3>;
      case 3:
        return <h3 style={{ background: '#A57CDB' }}>待机</h3>;
      case 4:
        return <h3 style={{ background: '#BDBDBD' }}>通讯中断</h3>;
    }
  }
  render() {
    let { nodeState, nodeDetailData, assetNum } = this.props.state;
    let { zcloading, sbloading } = this.state;
    return (
      <div className={styles.NBdetail}>
        <div className={styles.NBdetail_head}>
          <div style={{ cursor: 'pointer' }} onClick={this._backHandler.bind(this)}>
            <LeftOutlined style={{ fontSize: '13px', marginTop: '12px' }} />
            <span style={{ marginLeft: '20px', fontSize: '14px', color: `rgba(0,0,0,0.65)` }}>
              返回上一级
            </span>
          </div>
        </div>
        <Spin spinning={sbloading}>
          <div className={styles.NBdetail_detail}>
            <div className={styles.NBdetail_detail_head}>
              <h2>{nodeDetailData.pvAssetName}</h2>
              {this._nodeState.call(this)}{' '}
              <RightOutlined
                style={{ fontSize: '13px', paddingTop: '4px' }}
                onClick={() => this._onShowAssetMessageModal(true, assetNum, nodeState)}
              />
            </div>

            {HL_data.map((item) => {
              return this._onCellCompents(item, 'HL_data');
            })}
          </div>
        </Spin>

        <div className={styles.NBdetail_warn}>
          <div className={styles.NBdetail_warn_head}>
            <h2>告警信息</h2>
            <h3>{/* 查看历史信息 */}</h3>
          </div>
          {nodeState === 'fault' ? (
            <div className={styles.NBdetail_warn_body}>
              <div className={styles.Normal_content}>
                <div className={styles.Normal_content_head}>
                  <h2>
                    {nodeDetailData
                      ? nodeDetailData.errorMessageBody
                        ? moment(nodeDetailData.errorMessageBody.createTime || '').format(
                            'YYYY-MM-DD HH:mm:ss',
                          )
                        : '暂无信息'
                      : '暂无信息'}
                  </h2>
                  <h3>事故告警</h3>
                </div>
                <div className={styles.Normal_content_body}>
                  <div className={styles.Normal_content_body1}>
                    {nodeDetailData
                      ? nodeDetailData.errorMessageBody
                        ? nodeDetailData.errorMessageBody.description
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
        <Spin spinning={zcloading}>
          <div className={styles.NBdetail_money}>
            <div className={styles.NBdetail_money_head}>
              <h2>资产信息</h2>
              <RightOutlined
                style={{ fontSize: '13px' }}
                onClick={() => this._onShowAssetMessageModal(false, assetNum)}
              />
            </div>
            <div className={styles.NBdetail_money_body}>
              {HL_msg.map((item) => {
                return this._onCellCompents(item, 'HL_msg');
              })}
            </div>
          </div>
        </Spin>
      </div>
    );
  }
}

NBdetail.propTypes = {
  state: PropTypes.object,
  back: PropTypes.func,
};

export default NBdetail;
