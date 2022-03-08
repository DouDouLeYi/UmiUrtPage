import React from 'react';
import Sider from './components/Sider';
import Header from './components/Header';
import Monitor from './Monitor';
import style from './index.less';
import controlMainBasePage from '@/base/controlMainBasePage';
import Message from '#/components/Message';
import { connect } from 'dva';
import { OPERATE_ENUM } from './helper';
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { STATIONTYPE_ENUM } from '@/pages/helper';
import { stationInformation } from '@/services/centralized';

const getStionInfo = (array, selectId) => {
  let arr = array.filter((n) => n.deptNum === selectId);
  if (arr.length > 0) {
    return { ...arr[0] };
  }
  return {};
};
@connect(({ centralized, airforce }) => ({
  centralized,
  airforce,
}))
class Centralized extends controlMainBasePage {
  siderRef = React.createRef();
  monitorRef = React.createRef();
  headerRef = React.createRef();
  constructor(props) {
    super(props);
    this.state.screenBool = false;
    this.state.pageOperate = '';
    this.state.selectStationId = '';
    this.state.stationInfo = {};
    this.state.tabs = [];
    this.state.globalProps = {};
    this.state.switchStatus = true;
    this.state.airForceData = {};
  }

  componentWillUnmount() {
    mqttCentre.end();
    this.props.dispatch({
      type: 'centralized/onChangeData',
      payload: {
        deptNum: '',
        deptId: 0,
      },
    });
  }
  componentDidMount() {
    this.props.dispatch({
      type: 'PhotovoltaicTV/onChangeData', //dva存入场站类型
      payload: {
        stationType: STATIONTYPE_ENUM.CENTRALIZED, //风电场
      },
    });
    mqttCentre.connect();
    this._isTRSpinLoading_ = true;
    this._onGetStation(async () => {
      let { deptList = [], selectDeptId } = this.state;
      this.props.dispatch({
        type: 'PhotovoltaicTV/onChangeData',
        payload: {
          deptList,
        },
      });
      if (deptList.length > 0) {
        let selectId = deptList[0]?.deptNum || '';
        let queryUNum = this.props.history?.location?.query?.qid || '',
          queryUid = this.props.history?.location?.query?.qn || '';
        const isShow = deptList?.filter((_d) => _d?.deptNum === queryUNum);
        queryUNum = isShow?.length ? queryUNum : selectId;
        queryUid = isShow?.length ? queryUid : selectDeptId;
        this.setDeptNumAndId(queryUNum, queryUid);
      } else {
        this._isTRSpinLoading_ = false;
        this.setState({ spinLoding: false });
      }
    });
  }

  setDeptNumAndId = async (selectId, selectDeptId, upDate = false) => {
    let selectDeptIdTemp = selectDeptId;
    if (selectDeptId === 'undefined') {
      let arr = this.state.deptList.filter((n) => n.deptNum === String(selectId));
      selectDeptIdTemp = arr[0]?.deptId;
    }
    this.props.dispatch({
      type: 'centralized/onChangeData',
      payload: {
        deptNum: selectId || '',
        deptId: selectDeptIdTemp || 0,
      },
    });
    this.props.dispatch({
      type: 'PhotovoltaicTV/onChangeData',
      payload: {
        checkDeptList: [selectId],
        deptNum: selectId || '',
        deptId: selectDeptIdTemp || 0,
      },
    });
    await this.onGetStationInformation(selectId, true);
    if (upDate) {
      await this.handelStatus({ operateKey: this.state.pageOperate });
      await this.headerRef?.current?.onInit();
      await this.monitorRef?.current[this.state.pageOperate]?.current?._onInit();
      await this.siderRef?.current?._onInit({ deptId: selectDeptIdTemp, deptNum: selectId });
    }
  };

  async onGetStationInformation(deptNum, isFist = false) {
    const response = await stationInformation(deptNum);
    if (response && response.statusCode === HttpCode.SUCCESS && response.dataList.length > 0) {
      this._isTRSpinLoading_ = false;
      this.setState({
        selectStationId: deptNum,
        stationInfo: getStionInfo(this.state.deptList, deptNum),
        tabs: [...response.dataList],
        pageOperate: this.state.pageOperate || response.dataList[0]?.deptViewType || '',
        globalProps:
          JSON.stringify(this.state.globalProps) === '{}'
            ? response.dataList[0]
            : response.dataList.filter((_d) => _d?.deptViewType === this.state.pageOperate)[0],
      });
    } else {
      if (isFist) {
        this._isTRSpinLoading_ = false;
        this.setState({
          errorMsg: (response && response.message) || '您没有相关权限，请联系管理员',
        });
      } else {
        Message.error((response && response.message) || '您没有相关权限，请联系管理员');
      }
    }
  }

  handelSwitchStatus = (val) => {
    this.setState({
      switchStatus: val,
    });
  };

  handelTabView = (obj = {}) => {
    this.setState({
      pageOperate: obj.deptViewType || '',
      globalProps: obj,
    });
    this.handelStatus({ operateKey: obj.deptViewType });
  };

  onChangeStation(kid) {
    this.onGetStationInformation(kid[0]);
  }

  handelStatus = (e) => {
    this.siderRef.current?.updateStatus(e);
    !e?.fanId && e?.operateKey && this.monitorRef.current?.updateOperateKey(e?.operateKey || '');
  };

  changeOverView = (e) => {
    this.siderRef.current?._changeOverView(e);
  };

  getAMapInfo = (e) => {
    this.siderRef.current?._getAMapInfo(e);
  };

  setAMapData = (list) => {
    this.siderRef.current?._setAMapData(list);
  };

  setAirForceData = () => {
    this.setState({
      airForceData: this.props?.airforce?.AMapData?.allData || {},
    });
  };

  render() {
    let {
      screenBool,
      pageOperate,
      spinLoding,
      deptList = [],
      globalProps,
      stationInfo,
      tabs,
      switchStatus,
      airForceData,
      errorMsg,
      selectDeptId,
    } = this.state;
    if (this._isTRSpinLoading_ || spinLoding) {
      return this._onLoadingRender(false, true);
    }
    if (errorMsg.length > 0) {
      return this._onErrorRender(errorMsg, false, true);
    }
    if (deptList.length === 0) {
      return this._onEmptyRender(false, true);
    }
    const diagramObj = tabs.filter((n) => n.deptViewType === OPERATE_ENUM.OPERATE_DIAGRAM)[0];
    return (
      <div
        className={`${style.containerAll} ${
          screenBool ? style.containerAllModal : style.containerAll
        }`}
        id="containerAll"
      >
        <div className={style.containerLeft}>
          <Header
            tabs={tabs}
            ref={this.headerRef}
            dataList={deptList}
            deptId={selectDeptId}
            stationInfo={stationInfo}
            pageOperate={pageOperate}
            handelTabView={this.handelTabView}
            onChangeStation={this.onChangeStation.bind(this)}
            changeStatus={this.handelStatus}
            switchStatus={switchStatus}
            setDeptNumAndId={this.setDeptNumAndId}
          />
          <Monitor
            ref={this.monitorRef}
            switchStatus={switchStatus}
            handelSwitchStatus={this.handelSwitchStatus}
            handelTabView={this.handelTabView}
            stationInfo={stationInfo}
            setAirForceData={this.setAirForceData}
            changeStatus={this.handelStatus}
            changeOverView={this.changeOverView}
            getAMapInfo={this.getAMapInfo}
            setAMapData={this.setAMapData}
            pageOperate={pageOperate}
            tabs={tabs}
            globalProps={globalProps}
            loading={this._onLoadingRender}
          />
        </div>
        <Sider
          airForceData={airForceData}
          ref={this.siderRef}
          pageOperate={pageOperate}
          globalProps={globalProps}
          handelTabView={this.handelTabView}
          diagramObj={diagramObj}
        />
      </div>
    );
  }
}

export default connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
}))(Centralized);
