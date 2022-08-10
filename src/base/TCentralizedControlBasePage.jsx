import React from 'react';
import _ from 'lodash';
import Message from '#/components/Message';
import SwitchDept from '@/pages/CentralizedControl/components/SwitchDept';
import ControlMainBasePage from './controlMainBasePage';
import { HttpCode } from '#/utils/contacts';
import { selectDeptMenuCodeModal, DEPT_CODE_ENUM } from '@/pages/CentralizedControl/helper';
import { getStationInformation } from '@/services/centralizedControl.js';
import { currency } from '@/pages/CentralizedControl/js/currency';
/**
 * @state isChoice boolean 页面是否可点击
 * @state deptSelectType string 场站选择方式
 * @state deptOptionTabs Array 场站视图
 * @state optionPageInfo Object 当前展示视图
 */
class TCentralizedControlBasePage extends ControlMainBasePage {
  constructor(props) {
    super(props);
    this.state.spinLoading = true;
    this.state.isChoice = false;
    this.state.deptSelectType = DEPT_CODE_ENUM.radio;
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
        Object.keys(selectDeptMenuCodeModal)?.forEach((s) => {
          const slide = selectDeptMenuCodeModal[s];
          if (slide?.includes(menuCode)) {
            deptSelectType = DEPT_CODE_ENUM[s];
          }
        });
        const isRadio = deptSelectType === DEPT_CODE_ENUM.radio;
        if (!isRadio) {
          deptList?.forEach((d) => {
            !deptNums?.includes(d?.deptNum) && deptNums.push(d?.deptNum || '');
            !deptIds?.includes(d?.deptId) && deptIds.push(d?.deptId || '');
          });
        }
        const _deptList = deptList;
        let selectDeptObj = {},
          checkDept = [];

        if (isRadio) {
          let queryUNum = this.props.history?.location?.query?.qid || '';
          const isDeptList = deptList?.filter((_d) => _d?.deptNum === queryUNum);
          checkDept = isDeptList?.length ? [...isDeptList] : [deptList[0]];
        } else {
          checkDept = [...deptList];
        }

        _.forEach(checkDept || [], (d) => {
          if (!selectDeptObj[d?.deptNum]) selectDeptObj[d?.deptNum] = { ...(d || {}) };
        });

        let hisDeptNum = this.props.history?.location?.query?.qid || '',
          newSelectDeptObj = _.cloneDeep(selectDeptObj);
        if (hisDeptNum) newSelectDeptObj = { [hisDeptNum]: selectDeptObj[hisDeptNum] || {} };
        this.setState(
          {
            deptList: _deptList,
            selectDeptObj: hisDeptNum ? newSelectDeptObj : selectDeptObj,
            deptSelectType,
            optionPageInfo: obj?.optionPageInfo || {},
          },
          () => {
            callback && callback();
          },
        );
        await this.setDeptInfo(selectDeptObj);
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
  setDeptInfo = async (selectDeptObj = {}) => {
    const selectDeptKeysList = Object.keys(selectDeptObj || {});
    if (selectDeptKeysList?.length === 1) {
      await this.onGetStationInformation(selectDeptObj[selectDeptKeysList[0]]);
    }

    this.setState({
      spinLoading: false,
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

    if (response?.statusCode === HttpCode.SUCCESS) {
      if (!response?.dataList?.length) return;
      this.setState({
        deptOptionTabs: response?.dataList || [],
        optionPageInfo: response?.dataList[0] || {},
      });
    } else {
      this.setState({ errorMsg: response?.message || '您没有相关权限，请联系管理员' });
      Message.error(response?.message || '您没有相关权限，请联系管理员');
    }
  }

  // 视图内容是否可点击
  setOptionChoice = (bool = true) => {
    this.setState({
      isChoice: bool,
    });
  };

  //  切换场站视图
  handleTabView = (obj = {}) => {
    this.chartRef?.current?.setIconList(obj);
    this.setState({
      optionPageInfo: obj || {},
    });
  };

  // 切换场站更新视图
  upDataPage = async (dList = []) => {
    currency.setState({
      activeControlInfo: {},
    });
    let obj = {};
    dList.forEach((d) => {
      obj[d?.deptNum] = { ...d };
    });
    currency.setActiveAsset();
    this.setState(
      {
        selectDeptObj: obj,
        comLoading: true,
        alertLoading: true,
        isChoice: false,
      },
      async () => {
        await this.setPartsAndStatus();
        await this.getAlertList();
        dList?.length <= 1 && (await this.setDeptInfo(obj));
        await this.initData();
        await this.monitorMqttChange();
      },
    );
  };

  renderContent = (hasHomeButton) => {
    let { deptOptionTabs, deptList, isChoice, optionPageInfo, selectDeptObj } = this.state;
    return Object.keys(selectDeptObj)?.length ? (
      <SwitchDept
        deptOptionTabs={deptOptionTabs}
        isChoice={isChoice}
        isMultiple={false}
        isAll={selectDeptMenuCodeModal.all?.includes(this.props?.menuCode)}
        deptList={deptList}
        optionPageInfo={optionPageInfo}
        selectDeptObj={selectDeptObj}
        upDataPage={this.upDataPage.bind(this)}
        handleTabView={this.handleTabView.bind(this)}
        menuCode={this.props?.menuCode || ''}
        hasHomeButton={hasHomeButton}
      />
    ) : null;
  };

  render() {
    return <div />;
  }
}

export default TCentralizedControlBasePage;
