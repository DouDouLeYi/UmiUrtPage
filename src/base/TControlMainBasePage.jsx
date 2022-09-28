import React from 'react';
import _ from 'lodash';
import Message from '#/components/Message';
import controlMainBasePage from './controlMainBasePage';
import { HttpCode } from '#/utils/contacts';
import { MAIN_DEPT_SWITCH_ENUM } from '@/pages/helper';
import { stationInformation } from '@/services/monitoring.js';
import { pvStationInformation } from '@/services/pvControl.js';
import SwitchDept from '@/components/SwitchDept';

const getStionInfo = (array, deptNum) => {
  let arr = array.filter((n) => n.deptNum === deptNum);
  if (arr.length > 0) {
    return { ...arr[0] };
  }
  return {};
};

const _deptAll = {
  area: '',
  children: [],
  customerName: '',
  deptId: 0,
  deptName: '全部项目',
  deptNum: 'all',
  fullName: '全部项目',
  label: '场站',
  latitude: '',
  longitude: '',
  parentId: 0,
  region: '',
};
class TControlMainBasePage extends controlMainBasePage {
  isShowSwitchTabs = true;
  deptResUrl = '';
  allDeptList = [];
  hrefUrlDeptNum = '';

  constructor(props) {
    super(props);

    this.state.spinLoading = true;
    this.state.isChoice = false;
    this.state.deptId = '';
    this.state.disPlay = '';
    this.state.deptNum = null;
    this.state.checkDeptList = [];
    this.state.deptInfo = {};
    this.state.deptOptionTabs = '';
    this.state.optionPageType = '';
    this.state.deptOptionTabIndex = 0;
    this.state.errorMsg = '';
    this.state.optionPageInfo = {};
    this.state.deptSwitchType = MAIN_DEPT_SWITCH_ENUM.ENUM_SELECT;
  }

  componentWillUnmount() {}

  componentDidMount() {}

  // 初始化
  _onInite = async (callback, obj = {}) => {
    const {
      type = 'all',
      isShowSwitchTabs = true,
      deptResUrl = '',
      deptOptionTabIndex,
      deptSwitchType,
      checkType = 'all',
      isReset,
      showSearch,
    } = obj;
    this.hrefUrlDeptNum = obj?.deptNum === 'all' ? '' : obj?.deptNum;
    this.isShowSwitchTabs = isShowSwitchTabs;
    this.deptResUrl = deptResUrl;
    this.deptOptionTabIndex = deptOptionTabIndex;
    this.checkType = checkType;
    this.isReset = isReset;
    // 获取场信息
    await this._onGetDeptStation(async () => {
      let { deptList = [] } = this.state;
      const _list = [].concat(
        type === 'all' ? [_deptAll] : [],
        type === 'all' ? deptList : deptList?.filter((_d) => _d?.deptNum === obj?.deptNum) || [],
      );
      if (deptList.length > 0) {
        this.setState(
          {
            deptList: _list,
            deptSwitchType,
            showSearch,
          },
          () => {
            callback && callback();
          },
        );

        let deptNum = obj?.deptNum === 'all' ? _list[0]?.deptNum || '' : '',
          selectDeptId = obj?.deptNum === 'all' ? _list[0]?.deptId || 0 : 0;
        await this.setDeptNumAndId(deptNum, selectDeptId, obj?.deptNum || 'all');
      } else {
        this.setState({
          deptList: [],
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
  setDeptNumAndId = async (deptNum, deptId = 0, disPlay = '') => {
    let checkDeptList = Array.isArray(deptNum) ? [...(deptNum || [])] : [deptNum || disPlay],
      deptS = {};
    if (disPlay === 'all') {
      if (!Array.isArray(deptNum)) {
        checkDeptList = [];
        _.map(this.state.deptList || [], (_d) => {
          if (_d?.deptNum === 'all') return;
          checkDeptList.push(_d?.deptNum || '');
          this.allDeptList.push(_d?.deptNum || '');
        });
      }
    } else {
      deptS = _.filter(this.state.deptList || [], (_d) => _d?.deptNum === checkDeptList[0])[0];
      this.props.dispatch({
        type: 'centralized/onChangeData',
        payload: {
          deptNum: deptS?.deptNum || '',
          deptId: deptS?.deptId || 0,
        },
      });
    }

    this.setState({
      deptNum: this.hrefUrlDeptNum ? this.hrefUrlDeptNum : 'all',
      deptId: deptId || deptS?.deptId,
      checkDeptList,
      disPlay: disPlay === 'all' ? 'all' : '',
      spinLoading: false,
    });
    // if (this.isShowSwitchTabs) {
    await this.onGetStationInformation(deptNum);
    // }
  };

  /**
   * 获取场站下的视图内容
   *
   * @param deptNum 场Num
   */
  async onGetStationInformation(deptNum = []) {
    this.setOptionChoice(true);
    let response = null;
    if (this.deptResUrl) {
      response = await stationInformation(this.deptResUrl, '');
    } else {
      response = await pvStationInformation();
    }

    if (response?.statusCode === HttpCode.SUCCESS && response?.data?.length > 0) {
      this.setState({
        deptInfo: getStionInfo(this.state.deptList, deptNum[0]),
        deptOptionTabs: response?.data || [],
        optionPageType: response?.data[this.deptOptionTabIndex]?.deptViewType || '',
        optionPageInfo: response?.data[this.deptOptionTabIndex] || {},
      });
    } else {
      this.setState({ errorMsg: response?.message || '您没有相关权限，请联系管理员' });
      Message.error(response?.message || '您没有相关权限，请联系管理员');
    }
  }

  // 视图内容是否loading
  setOptionChoice = (bool = true) => {
    this.setState({
      isChoice: bool,
    });
  };

  // 切换场站更新视图
  upDataPage = async (obj = {}) => {
    this.hrefUrlDeptNum = obj?.label?.length > 1 ? 'all' : obj?.label[0];
    await this.setDeptNumAndId(obj?.label || [], obj?.key || 0, obj?.disPlay || '');
    this._upDataPage(this.state.optionPageInfo);
  };

  /**
   * 切换场站视图
   */
  handelTabView = (obj = {}) => {
    this.setState({
      optionPageType: obj?.deptViewType || '',
      optionPageInfo: obj || {},
    });

    this._handelTabView(obj);
  };

  renderContent = (hiddenSwitchTabsBox = 0) => {
    let {
      optionPageType,
      deptOptionTabs,
      deptNum,
      deptId,
      deptList,
      checkDeptList,
      isChoice,
      deptSwitchType,
      disPlay,
      showSearch,
    } = this.state;
    return optionPageType && checkDeptList?.length ? (
      <SwitchDept
        ref={this.headerRef}
        showSearch={showSearch}
        deptSwitchType={deptSwitchType}
        deptResUrl={optionPageType}
        deptOptionTabs={deptOptionTabs}
        isChoice={isChoice}
        deptNum={deptNum}
        deptId={deptId}
        deptList={deptList}
        disPlay={disPlay}
        checkType={this.checkType}
        checkDeptList={checkDeptList}
        deptAll={_deptAll}
        allDeptList={this.allDeptList}
        isReset={this.isReset}
        isShowSwitchTabs={this.isShowSwitchTabs}
        hiddenSwitchTabsBox={!!hiddenSwitchTabsBox}
        upDataPage={this.upDataPage.bind(this)}
        handelTabView={this.handelTabView.bind(this)}
      />
    ) : null;
  };

  render() {
    return <div />;
  }
}

export default TControlMainBasePage;
