import React from 'react';
import _ from 'lodash';
import Message from '#/components/Message';
import SwitchDept from '@/pages/CentralizedControl/components/SwitchDept';
import ControlMainBasePage from './controlMainBasePage';
import { HttpCode } from '#/utils/contacts';
import { selectDeptMenuCodeModal, DEPT_CODE_ENUM } from '@/pages/CentralizedControl/helper';
import { getStationInformation } from '@/services/centralizedControl.js';

const deptAllInfo = {
  deptId: [],
  deptName: '全部',
  deptNum: [],
  fullName: '全部',
};
/**
 * @state isChoice boolean 页面是否可点击
 * @state deptSelectType string 场站选择方式
 * @state showPageDeptObj Object 右上角展示的场
 * @state deptOptionTabs Array 场站视图
 * @state optionPageInfo Object 当前展示视图
 */
class TCentralizedControlBasePage extends ControlMainBasePage {
  constructor(props) {
    super(props);
    this.state.spinLoading = true;
    this.state.isChoice = false;
    this.state.deptSelectType = DEPT_CODE_ENUM.radio;
    this.state.showPageDeptObj = {};
    this.state.deptOptionTabs = [];
    this.state.optionPageInfo = {};
    this.state.selectDeptObj = {};
  }

  // 初始化
  _onInit = async (callback, obj = {}) => {
    // 获取场信息
    await this._onGetDeptStation(async () => {
      let { deptList = [] } = this.state,
        deptSelectType = '',
        deptNums = [],
        deptIds = [];
      const { menuCode = '' } = this.props;

      if (deptList?.length > 0) {
        Object.keys(selectDeptMenuCodeModal)?.forEach(s => {
          const slide = selectDeptMenuCodeModal[s];
          if (slide?.includes(menuCode)) {
            deptSelectType = DEPT_CODE_ENUM[s];
          }
        });
        const isRadio = deptSelectType === DEPT_CODE_ENUM.radio;
        if (!isRadio) {
          deptList?.forEach(d => {
            !deptNums?.includes(d?.deptNum) && deptNums.push(d?.deptNum || '');
            !deptIds?.includes(d?.deptId) && deptIds.push(d?.deptId || '');
          });
        }
        const _deptList = isRadio
            ? deptList
            : [].concat(
                [{ ...deptAllInfo, deptNum: [...(deptNums || [])], deptId: [...(deptIds || [])] }],
                deptList,
              ),
          checkDept = isRadio ? [deptList[0]] : deptList;

        let selectDeptObj = {};

        _.forEach(checkDept || [], d => {
          if (!selectDeptObj[d?.deptNum]) selectDeptObj[d?.deptNum] = { ...(d || {}) };
        });

        this.setState(
          {
            deptList: _deptList,
            selectDeptObj,
            deptSelectType,
            optionPageInfo: obj?.optionPageInfo || {},
          },
          () => {
            callback && callback();
          },
        );
        await this.setDeptInfo(selectDeptObj, _deptList[0]);
      } else {
        this.setState({
          deptList: [],
          spinLoading: false,
        });
      }
    });
  };

  /**
   * 当前选中的场
   *
   * @param selectDeptObj 场列表
   * @param dept 展示在页面的场
   */
  setDeptInfo = async (selectDeptObj = {}, dept = {}) => {
    const selectDeptKeysList = Object.keys(selectDeptObj || {});
    if (selectDeptKeysList?.length === 1) {
      await this.onGetStationInformation(selectDeptObj[selectDeptKeysList[0]]);
    }

    this.setState({
      spinLoading: false,
      showPageDeptObj: dept,
    });
  };

  /**
   * 获取场站下的视图内容
   *
   * @param deptInfo 场
   */
  async onGetStationInformation(deptInfo = {}) {
    const params = {
      deptNum: deptInfo?.deptNum || '',
      menuCode: this.props.menuCode || '',
    };
    let response = await getStationInformation(params);

    if (response?.statusCode === HttpCode.SUCCESS && response?.dataList?.length) {
      this.setState({
        deptOptionTabs: response?.dataList || [],
        optionPageInfo: response?.dataList[0] || {},
      });
    } else {
      this.setState({ errorMsg: response?.message || '您没有相关权限，请联系管理员' });
      Message.error(response?.message || '您没有相关权限，请联系管理员');
    }
    this.setOptionChoice(true);
  }

  // 视图内容是否可点击
  setOptionChoice = (bool = true) => {
    this.setState({
      isChoice: bool,
    });
  };

  //  切换场站视图
  handleTabView = (obj = {}) => {
    this.setState({
      optionPageInfo: obj || {},
    });

    this._handelTabView && this._handelTabView(obj); // TODO
  };

  // 切换场站更新视图
  upDataPage = async (obj = {}, dList = []) => {
    if (dList?.length) {
      this.setState({
        deptList: dList,
      });
    }
    await this.setDeptInfo(obj);
    this._upDataPage(this.state.optionPageInfo); // TODO
  };

  renderContent = () => {
    let {
      deptOptionTabs,
      deptList,
      isChoice,
      showPageDeptObj,
      optionPageInfo,
      selectDeptObj,
    } = this.state;
    return Object.keys(showPageDeptObj)?.length ? (
      <SwitchDept
        deptOptionTabs={deptOptionTabs}
        isChoice={isChoice}
        isMultiple={selectDeptMenuCodeModal.checkbox?.includes(this.props?.menuCode)}
        deptList={deptList}
        showPageDeptObj={showPageDeptObj}
        optionPageInfo={optionPageInfo}
        selectDeptObj={selectDeptObj}
        upDataPage={this.upDataPage.bind(this)}
        handleTabView={this.handleTabView.bind(this)}
      />
    ) : null;
  };

  render() {
    return <div />;
  }
}

export default TCentralizedControlBasePage;
