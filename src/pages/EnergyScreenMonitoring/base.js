import React from 'react';
import _ from 'lodash';
import Message from '#/components/Message';
import controlMainBasePage from '@/base/controlMainBasePage';
import { HttpCode } from '#/utils/contacts';
import { MAIN_DEPT_SWITCH_ENUM } from '@/pages/helper';
import { stationInformation } from '@/services/monitoring';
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
  deptName: '全部场站',
  deptNum: 'all',
  fullName: '全部场站',
  label: '场站',
  latitude: '',
  longitude: '',
  parentId: 0,
  region: '',
};
class TControlBasePage extends controlMainBasePage {
  isShowSwitchTabs = true;
  deptResUrl = '';
  allDeptList = [];

  constructor(props) {
    super(props);

    this.state.spinLoading = true;
    this.state.isChoice = false;
    this.state.deptId = '';
    this.state.deptNum = '';
    this.state.checkDeptList = [];
    this.state.deptList = [];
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
  _onInite = (callback, obj = {}) => {
    const {
      type = 'all',
      isShowSwitchTabs = true,
      deptResUrl = '',
      deptOptionTabIndex,
      deptSwitchType,
    } = obj;
    this.isShowSwitchTabs = isShowSwitchTabs;
    this.deptResUrl = deptResUrl;
    this.deptOptionTabIndex = deptOptionTabIndex;
    // 获取场信息
    this._onGetStation(async () => {
      let { deptList = [] } = this.state;
      const _list = [].concat(type === 'all' ? [_deptAll] : [], deptList);
      if (_list.length > 0) {
        this.setState(
          {
            deptList: _list,
            deptSwitchType,
          },
          () => {
            callback && callback();
          },
        );

        let deptNum = _list[0]?.deptNum || '',
          selectDeptId = _list[0]?.deptId || 0;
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
  setDeptNumAndId = async (deptNum, deptId = 0) => {
    let checkDeptList = Array.isArray(deptNum) ? [...(deptNum || [])] : [deptNum];
    if (deptNum === 'all') {
      checkDeptList = [];
      _.map(this.state.deptList || [], (_d) => {
        if (_d?.deptNum === 'all') return;
        checkDeptList.push(_d?.deptNum || '');
        this.allDeptList.push(_d?.deptNum || '');
      });
    }

    this.setState({
      deptNum,
      deptId,
      checkDeptList,
      spinLoading: false,
    });
    if (this.isShowSwitchTabs) {
      this.onGetStationInformation(deptNum);
    }
  };

  /**
   * 获取场站下的视图内容
   *
   * @param deptNum 场Num
   */
  async onGetStationInformation(deptNum = '') {
    this.setOptionChoice(true);
    const response = await stationInformation(this.deptResUrl, '');

    if (response?.statusCode === HttpCode.SUCCESS && response?.data?.length > 0) {
      this.setState({
        deptInfo: getStionInfo(this.state.deptList, deptNum),
        deptOptionTabs: response?.data,
        optionPageType: response?.data[this.deptOptionTabIndex]?.deptViewType || '',
        optionPageInfo: response.data[this.deptOptionTabIndex] || {},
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
    await this.setDeptNumAndId(obj?.label, obj?.key);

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

  renderContent = () => {
    let {
      optionPageType,
      deptOptionTabs,
      deptNum,
      deptId,
      deptList,
      checkDeptList,
      isChoice,
      deptSwitchType,
    } = this.state;
    return optionPageType ? (
      <SwitchDept
        ref={this.headerRef}
        deptSwitchType={deptSwitchType}
        optionPageType={optionPageType}
        deptOptionTabs={deptOptionTabs}
        isChoice={isChoice}
        deptNum={deptNum}
        deptId={deptId}
        deptList={deptList}
        checkDeptList={checkDeptList}
        allDeptList={this.allDeptList}
        isShowSwitchTabs={this.isShowSwitchTabs}
        upDataPage={this.upDataPage.bind(this)}
        handelTabView={this.handelTabView.bind(this)}
      />
    ) : null;
  };

  render() {
    return <div />;
  }
}

export default TControlBasePage;
