import React from 'react';
import styles from './index.less';
import { connect } from 'dva';
import { Button, Space } from 'antd';
import { HttpCode } from '#/utils/contacts';
import { getRemoteControlData } from '@/services/energyStorageRemoteControl';
import { getDeptSiteData } from '@/services/monitoring';
import _ from 'lodash';
import controlMainBasePage from '@/base/controlMainBasePage';
import ContentFrom from './ContentFrom/index';
import EditScreenMonitoring from './editIndex';
import hocModal from '@/components/ModalHoc';
import AloneSelect from '@/components/AloneSelect';

@connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
}))
class ScreenMonitoring extends controlMainBasePage {
  equipmentRef = React.createRef();
  constructor(props) {
    super(props);
    this.state.spinLoading = true;
    this.state.contentSpinLoading = true;
    this.state.deptNum = '';
    this.state.deptId = 0;
    this.state.contentErrorMsg = '';
    this.state.equipmentList = {};

    this.state.dataObj = {};
  }

  componentWillUnmount() {}

  componentDidMount() {
    this.onInite();
  }

  onInite = async () => {
    await this.getDeptList();
  };

  // 获取场信息
  getDeptList = () => {
    this._onGetStation(async () => {
      let { deptList = [] } = this.state;
      if (deptList.length > 0) {
        let deptNum = deptList[0]?.deptNum || '',
          selectDeptId = deptList[0]?.deptId || 0;
        this.setDeptNumAndId(deptNum, selectDeptId);
      } else {
        this.setState({
          spinLoading: false,
        });
      }
    });
  };

  /**
   * 存储deptId、deptNum
   *
   * @param deptNum 场Num
   * @param deptId 场id
   */
  setDeptNumAndId = async (deptNum = '', deptId = 0) => {
    this.setState(
      {
        deptNum,
        deptId,
      },
      () => {
        this.getEquimentList();
      },
    );
  };

  // 获取设备列表
  getEquimentList = async () => {
    const { deptNum } = this.state;
    const params = {
      thirdClassList: ['ALL_IN_ONE'],
      deptNumList: deptNum ? [deptNum] : [],
      currentPage: 1,
      menuCode: this.props.menuCode,
      modularCode: 'assetMatrix',
      size: 1000,
      stateList: [],
    };
    let res = await getDeptSiteData('/common-monitor/common/listAssetBusinessDatas', params);
    let equipmentList = _.map(res?.data[deptNum]?.dataList || [], (_t) => {
      return {
        ..._t,
        value: _t?.assetInfo?.assetName || '',
        code: _t?.assetInfo?.assetNum || '',
      };
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      this.setState(
        {
          equipmentList: res?.data[deptNum] || {},
          assetNum: equipmentList[0]?.code || '',
          assetName: equipmentList[0]?.value || '',
          spinLoading: false,
        },
        () => {
          this.equipmentRef?.current?.upData && this.equipmentRef?.current?.upData(equipmentList);
          this.getContentInfo();
        },
      );
    } else {
      this.setState({
        spinLoading: false,
        errorMsg: res?.message || '请求设备列表接口失败',
      });
    }
  };

  // 获取页面数据
  getContentInfo = async () => {
    const { assetNum, deptNum } = this.state;
    const params = {
      assetNum,
      deptNum,
    };
    let res = await getRemoteControlData(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      this.setState({
        contentSpinLoading: false,
        dataObj: {
          assetParamBody: res?.assetParamBody || {},
          runParamBody: res?.runParamBody || {},
        },
        contentErrorMsg: '',
      });
    } else {
      this.setState({
        contentSpinLoading: false,
        contentErrorMsg: res?.message || '请求数据信息接口失败',
      });
    }
  };

  // 下拉框触发回调
  selectHandChange = (ele = {}, type = '') => {
    if (type === 'dept') {
      // 场站
      this.setState(
        {
          deptNum: ele?.value || '',
          contentSpinLoading: true,
        },
        async () => {
          await this.getEquimentList();
        },
      );
    } else if (type === 'equipment') {
      // 设备
      this.setState(
        {
          assetNum: ele?.value || '',
          assetName: ele?.label || '',
          contentSpinLoading: true,
        },
        async () => {
          await this.getContentInfo();
        },
      );
    }
  };

  btnClick = (type = '') => {
    const { dataObj, assetName, contentErrorMsg } = this.state;
    if (contentErrorMsg?.length) return;

    if (type === 'success') {
      hocModal.show(
        {
          title: '远程控制/下发指令',
          fanSlide: {},
          type: '',
          _eventSelectData: {},
          _otherParams: { deptNum: '' },
          _props: {},
          dataObj,
          assetName,
          getContentInfo: this.getContentInfo,
          backgroundC: '#161A1D',
        },
        EditScreenMonitoring,
      );
    }
  };

  updataData = () => {
    let { contentSpinLoading } = this.state;
    if (contentSpinLoading) return;
    this.setState(
      {
        contentSpinLoading: true,
      },
      () => {
        this.getContentInfo();
      },
    );
  };

  renderHeader = () => {
    let { deptList = [], equipmentList = [], contentSpinLoading, contentErrorMsg } = this.state;
    const _deptList = _.map(deptList || [], (_t) => {
      return {
        ...(_t || {}),
        code: _t?.deptNum || '',
        value: _t?.deptName || '',
      };
    });
    return (
      <>
        <div className={styles.remoteContainer_header}>
          <h2 className={styles.remoteContainer_header_title}>远程控制</h2>
          {/*<span className={styles.remoteContainer_header_operation}>操作记录查询</span>*/}
        </div>
        <div className={styles.remoteContainer_screen}>
          <div className={styles.remoteContainer_screen_select}>
            <div className={styles.rss_oneselect}>
              <AloneSelect
                data={_deptList}
                isClick={contentSpinLoading}
                callBack={(ele) => this.selectHandChange(ele, 'dept')}
                styles={{ minWidth: 100 }}
              />
            </div>
            <div className={styles.rss_twoselect}>
              <AloneSelect
                ref={this.equipmentRef}
                data={equipmentList}
                isClick={contentSpinLoading}
                callBack={(ele) => this.selectHandChange(ele, 'equipment')}
                styles={{ minWidth: 100 }}
              />
            </div>
          </div>
          <div className={styles.remoteContainer_screen_btn}>
            <Space>
              <Button
                type="primary"
                style={
                  contentSpinLoading || contentErrorMsg?.length
                    ? {
                        color: '#6C717A',
                        border: '#6C717A 1px solid',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '5px',
                      }
                    : { borderRadius: '5px', backgroundColor: '#18A0FB' }
                }
                onClick={() => this.updataData()}
                disabled={contentSpinLoading || contentErrorMsg?.length}
              >
                刷新
              </Button>
              <Button
                type="primary"
                style={
                  contentSpinLoading || contentErrorMsg?.length
                    ? {
                        color: '#6C717A',
                        border: '#6C717A 1px solid',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '5px',
                      }
                    : { borderRadius: '5px', backgroundColor: '#18A0FB' }
                }
                onClick={() => this.btnClick('success')}
                disabled={contentSpinLoading || contentErrorMsg?.length}
              >
                下发指令
              </Button>
            </Space>
            {/*<Button*/}
            {/*disabled={false}*/}
            {/*type="primary"*/}
            {/*ghost={true}*/}
            {/*className={`${styles.rsb_ghostbutton}`}*/}
            {/*onClick={() => this.btnClick('clear')}*/}
            {/*>执行全部策略</Button>*/}
          </div>
        </div>
      </>
    );
  };

  renderContent = () => {
    let { contentSpinLoading, contentErrorMsg, dataObj = {}, assetName = '' } = this.state;
    if (contentSpinLoading) {
      return this._onLoadingRender(false, true);
    }
    if (contentErrorMsg.length) {
      return this._onErrorRender(contentErrorMsg, false, true);
    }
    if (!Object.keys(dataObj).length) {
      return this._onEmptyRender(false, true);
    }
    return <ContentFrom dataObj={dataObj} assetName={assetName} />;
  };

  render() {
    let { errorMsg, spinLoading, deptList = [] } = this.state;
    if (spinLoading) {
      return this._onLoadingRender(false, true);
    }
    if (errorMsg.length) {
      return this._onErrorRender(errorMsg, false, true);
    }
    if (!deptList?.length) {
      return this._onEmptyRender(false, true);
    }
    return (
      <div className={styles.remote}>
        <div className={styles.remoteContainer}>
          {this.renderHeader()}
          {this.renderContent()}
        </div>
      </div>
    );
  }
}

export default ScreenMonitoring;
