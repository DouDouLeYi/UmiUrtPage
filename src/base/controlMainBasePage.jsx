import React from 'react';
import styles from '#/base/index.less';
import emitter from '#/utils/events';
import renovate from '#/utils/renovate';
import TMainBasePage from '#/base/TMainBasePage.jsx';
import { Spin } from 'antd';
import { isDark } from '#/utils/utils';
import { HttpCode } from '#/utils/contacts';
import { powersDataType } from '#/utils/userHelper';
import { queryDataPower, queryDeptDataPower } from '@/services/user';
import { onCheckFeed } from '#/utils/interactive';

export default class ControlMainBasePage extends TMainBasePage {
  constructor(props) {
    super(props);
    this._isSpinLoading_ = false;
  }

  componentDidMount() {
    super.componentDidMount();
  }

  componentWillUnmount() {
    super.componentWillUnmount();
  }

  async _onGetStation(callBack, menuCode) {
    this.setState({ spinLoding: true });
    let res = await queryDataPower(menuCode || this.props.menuCode);
    this._isSpinLoading_ = false;
    if (res && res.statusCode === HttpCode.SUCCESS) {
      let powerObj = {};
      Object.keys(powersDataType).forEach((item) => {
        const array = res.powers.filter((n) => n.type === powersDataType[item]);
        if (array.length > 0) {
          powerObj[item] = array[0].json || [];
        }
      });
      if (
        Object.keys(powerObj?.settlement || {}).length > 0 &&
        Object.keys(powerObj?.region || {}).length === 0
      ) {
        powerObj.region = [...powerObj.settlement];
      }
      let obj = {};
      if (powerObj.station && powerObj.station.length > 0) {
        const item = powerObj.station[0];
        obj.selectStationList = [item.value, item.children[0].value];
        obj.selectStationId = item.children[0].value;
      }
      let tDept = powerObj.dept ? powerObj.dept.manageList || [] : [];
      if (tDept.length > 0) {
        const item = tDept[0];
        obj.selectDeptList = [item.deptNum];
        obj.selectDeptId = item.deptId;
      }
      if (powerObj.region && powerObj.region.length > 0) {
        const item = powerObj.region[0];
        obj.selectRegionList = [item.value, item.children[0].value];
      }
      this.setState(
        {
          spinLoding: false,
          errorMsg: '',
          deptList: tDept,
          dataSourceList: powerObj.source,
          decomposeStrategyList: powerObj.strategy,
          stationList: powerObj.station,
          regionList: powerObj.region,
          ...obj,
        },
        () => {
          onCheckFeed();
          callBack && callBack();
        },
      );
    } else {
      this.setState({ spinLoding: false, errorMsg: (res && res.message) || '' });
    }
  }

  async _onGetDeptStation(callBack, menuCode) {
    this.setState({ spinLoding: true });
    const mc = menuCode || this.props.menuCode;
    let res = await queryDeptDataPower(mc);
    this._isSpinLoading_ = false;
    if (res && res.statusCode === HttpCode.SUCCESS) {
      this.setState(
        {
          spinLoding: false,
          errorMsg: '',
          deptList: res?.commonDeptConfigBody || [],
        },
        () => {
          onCheckFeed();
          callBack && callBack();
        },
      );
    } else {
      this.setState({ spinLoding: false, errorMsg: (res && res.message) || '' });
    }
  }

  async _onCascaderChange(value, type, deptNum = '') {
    let obj = { index: 1 };
    const { dashboardIndex } = this.props;
    if (renovate.isRenovate || dashboardIndex === 'confirm') {
      obj = await alert.show('当前工作将不被保存，继续执行此操作？');
    }
    if (obj.index === 1) {
      if (type === 'dept') {
        const array = value || '';
        this._onChangeStation({ selectDeptId: array });
        emitter.emit('onChangeRegion', array, deptNum);
      }
    }
  }

  _onChangeStation(obj) {
    this.setState({
      ...obj,
    });
  }

  renderLoading(border = true, dark = false) {
    return (
      <div
        className={`${isDark() || dark ? styles.darkbasebox : styles.basebox}`}
        style={{ borderTopWidth: `${border ? 1 : 0}px` }}
      >
        <Spin className={styles.spin} />
      </div>
    );
  }

  render() {
    return <div />;
  }
}
