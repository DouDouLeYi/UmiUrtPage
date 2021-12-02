import React from 'react';
import styles from './index.less';
import Message from '#/components/Message';
import Header from './components/Header';
import ViewPages from './ViewPages';
import Side from './Side';
import controlMainBasePage from '@/base/controlMainBasePage';
import { connect } from 'dva';
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { OPTION_ENUM } from '@/pages/PhotovoltaicPV/Side/helper';
import _ from 'lodash';
import { STATIONTYPE_ENUM } from '@/pages/helper';
import { stationInformation } from '@/services/pvControl';

const getStionInfo = (array, deptNum) => {
  let arr = array.filter(n => n.deptNum === deptNum);
  if (arr.length > 0) {
    return { ...arr[0] };
  }
  return {};
};

const _deptList = [
  {
    area: '',
    children: [],
    customerName: '',
    deptId: 0,
    deptName: '全部场站',
    deptNum: 'all',
    fullName: '全部场站',
    label: '场站',
    latitude: '',
    longitude: '',
    parentId: 0,
    region: '',
  },
];
@connect(({ PhotovoltaicTV, global }) => ({
  PhotovoltaicTV,
  menuCode: global?.configure?.menuCode || '',
}))
class PhotovoltaicPV extends controlMainBasePage {
  viewPagesRef = React.createRef();
  sideRef = React.createRef();
  headerRef = React.createRef();

  constructor(props) {
    super(props);
    this.state._isTRSpinLoading_ = true;
    this.state.errorMsg = '';
    this.state.deptNum = '';
    this.state.isChoice = false; // 是否允许切换场视图
    this.state.deptInfo = {}; // 当前场详情
    this.state.deptOptionTabs = []; // 当前场视图内容
    this.state.optionPageType = ''; // 当前场视图code
    this.state.optionPageInfo = {}; // 当前场视图详情
  }

  componentWillUnmount() {
    mqttCentre.end();
  }

  componentDidMount() {
    this.props.dispatch({
      type: 'PhotovoltaicTV/onChangeData', //dva存入场站类型
      payload: {
        stationType: STATIONTYPE_ENUM.PHOTOVOLTAICPV, //光伏
      },
    });
    mqttCentre.connect();
    this._onInite();
  }

  // models存储场信息
  _dispathDeptData = (obj = {}) => {
    this.props.dispatch({
      type: 'PhotovoltaicTV/onChangeData',
      payload: {
        deptNum: obj?.deptNum || '',
        disPlay: obj?.deptNum || '',
        deptId: obj?.deptId || 0,
        checkDeptList: obj?.checkDeptList || [],
      },
    });
  };

  // 初始化
  _onInite = () => {
    // 获取场信息
    this._onGetStation(async () => {
      let { deptList = [] } = this.state;
      const _list = [].concat(_deptList, deptList);
      if (_list.length > 0) {
        let deptNum = _list[0]?.deptNum || '',
          selectDeptId = _list[0]?.deptId || 0;
        this.props.dispatch({
          type: 'PhotovoltaicTV/onChangeData',
          payload: {
            deptList: _list,
          },
        });
        this.setDeptNumAndId(deptNum, selectDeptId);
      } else {
        this.setState({
          _isTRSpinLoading_: false,
          spinLoding: false,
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
    let checkDeptList = [deptNum];
    if (deptNum === 'all') {
      checkDeptList = [];
      _.map(this.state.deptList || [], _d => {
        checkDeptList.push(_d?.deptNum || '');
      });
      this.props.dispatch({
        type: 'PhotovoltaicTV/onChangeData',
        payload: {
          allDeptList: checkDeptList || [],
        },
      });
    }
    this.setState({
      deptNum,
    });
    await this._dispathDeptData({ deptNum, deptId, checkDeptList });
    await this.onGetStationInformation(deptNum);
  };

  /**
   * 获取场站下的视图内容
   *
   * @param deptNum 场Num
   */
  async onGetStationInformation(deptNum = '') {
    this.setOptionChoice(false);
    const response = await stationInformation(deptNum);
    if (response?.statusCode === HttpCode.SUCCESS && response?.data?.length > 0) {
      this.setState({
        deptInfo: getStionInfo(this.state.deptList, deptNum),
        deptOptionTabs: response?.data,
        optionPageType: response?.data[0]?.deptViewType || '',
        optionPageInfo: response.data[0] || {},
      });
    } else {
      this.setState({ errorMsg: response?.message || '您没有相关权限，请联系管理员' });
      Message.error(response?.message || '您没有相关权限，请联系管理员');
    }

    this.setState({
      _isTRSpinLoading_: false,
    });
  }

  // 切换场站更新视图
  _upDataPage = async (obj = {}) => {
    const { optionPageType } = this.state;
    await this.setDeptNumAndId(obj?.label, obj?.key);
    this.headerRef?.current?._onInit();
    this.sideRef?.current?._onInit();
    await this.viewPagesRef?.current?._upDataOption({ deptViewType: optionPageType });
    this.viewPagesRef?.current[optionPageType]?.current?._onInit();
    this.viewPagesRef?.current[optionPageType]?.current?._upData &&
      this.viewPagesRef?.current[optionPageType]?.current?._upData();
  };

  // 视图内容是否loading
  setOptionChoice = (bool = true) => {
    this.setState({
      isChoice: bool,
    });
  };

  /**
   * 切换场站视图
   */
  handelTabView = (obj = {}) => {
    this.setState({
      optionPageType: obj?.deptViewType || '',
      optionPageInfo: obj || {},
    });

    // 更新视图
    this.viewPagesRef?.current?._upDataOption(obj);
    this.sideRef?.current?._upDataOption(obj);
  };

  // 单个设备
  equipmentData = (obj = {}) => {
    const { slide = {} } = obj;
    let _param = {
      ...obj,
      deptViewType:
        JSON.stringify(slide) === '{}' ? this.state.optionPageType : OPTION_ENUM.ENUM_EQUIPMENT,
    };
    this.sideRef?.current?._upDataOption(_param);
  };

  render() {
    let {
      optionPageType,
      optionPageInfo,
      deptOptionTabs,
      deptInfo,
      deptNum,
      errorMsg,
      spinLoding,
      deptList = [],
      isChoice,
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
    return (
      <div className={`${styles.photovoltaicContainer}`} id="photovoltaicContainer">
        <div className={`${styles.photovoltaicContainer_left} ${styles.photovoltaicContainer_box}`}>
          {optionPageType ? (
            <Header
              ref={this.headerRef}
              optionPageType={optionPageType}
              deptOptionTabs={deptOptionTabs}
              isChoice={isChoice}
              deptNum={deptNum}
              _upDataPage={this._upDataPage.bind(this)}
              handelTabView={this.handelTabView.bind(this)}
            />
          ) : null}
          {optionPageType ? (
            <ViewPages
              ref={this.viewPagesRef}
              deptInfo={deptInfo}
              optionPageType={optionPageType}
              optionPageInfo={optionPageInfo}
              deptOptionTabs={deptOptionTabs}
              isChoice={isChoice}
              setOptionChoice={this.setOptionChoice.bind(this)}
              equipmentData={_.throttle(this.equipmentData.bind(this), 800)}
            />
          ) : null}
        </div>
        {optionPageType ? <Side ref={this.sideRef} optionPageType={optionPageType} /> : null}
      </div>
    );
  }
}

export default PhotovoltaicPV;
