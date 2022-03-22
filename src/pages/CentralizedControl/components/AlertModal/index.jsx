import React, { Component } from 'react';
// import _ from 'lodash';
// import moment from 'moment';
import styles from './index.less';
// import Alert from '#/components/Alert';
// import zhCN from 'antd/lib/locale/zh_CN';
import Empty from '#/components/Empty/index';
// import Pagination from '@/components/Pagination';
import { HttpCode } from '#/utils/contacts';
// import { downloadHandle } from '#/utils/utils';
import { ImageRes } from '@/assets/img/control/index';
import { Button, Spin } from 'antd';
// import { Table, Button, Select, DatePicker, Spin, ConfigProvider, message } from 'antd';
import { getAlertType } from '@/services/centralizedControl';

// const { RangePicker } = DatePicker;
// const { Option } = Select;

export default class AlertModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      errorMessage: '',
      spinLoading: true,
      searchLoading: false,
      confirmedMask: false,
      currentPage: 1, // 当前页
      pageSize: 100,
      total: 0,
    };
  }

  async componentDidMount() {
    // console.log(this.props, 1)
    await this._onInit();
  }

  async componentWillUnmount() {}

  _onInit = async () => {
    await this.getAlertType();
  };

  // 系统告警类型
  getAlertType = async () => {
    const { currentPage, pageSize } = this.state;
    const { menuCode, selectDeptObj = {} } = this.props;
    const params = {
      currentPage,
      menuCode,
      size: pageSize,
      deptNumList: [...Object.keys(selectDeptObj || {})],

      alertTypeList: [],
      beginTime: 0,
      confirmed: '',
      endTime: 0,
      thirdClass: '',
    };
    let res = await getAlertType(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      console.log(res);
      this.setState({
        spinLoading: false,
        total: res?.total || 0,
      });
    } else {
      this.setState({
        spinLoading: false,
        errorMessage: res?.message || '请求接口失败',
      });
    }
  };

  btnClick = () => {};

  /**
   * 禁止选择日期截止到到今天
   *
   * @param current
   * @returns {*|boolean}
   */
  disabledDate(current) {
    const { dates } = this.state;
    if (!dates || dates.length === 0) {
      return false;
    }
    const tooLate = dates[0] && current.diff(dates[0], 'days') > 90;
    const tooEarly = dates[1] && dates[1].diff(current, 'days') > 90;
    return tooEarly || tooLate;
  }

  // 分页器触发
  paginationChange = (currentPage, pageSize) => {
    if (pageSize !== this.state.pageSize) {
      this.setState({
        currentPage: 1,
      });
    } else {
      this.setState({
        currentPage,
      });
    }
    this.setState(
      {
        pageSize,
        searchLoading: true,
      },
      () => {
        // this.getAlertList();
      },
    );
  };

  render() {
    const { spinLoading, errorMessage = '', total = 0 } = this.state;
    if (spinLoading) {
      return <Spin className={styles.alert_spin} />;
    }
    // if (!partsList?.length) {
    //   return (
    //     <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
    //   );
    // }
    if (errorMessage) {
      return (
        <Empty
          isLight={true}
          isBorder={false}
          icon={ImageRes.system_error}
          description={errorMessage || ''}
        />
      );
    }

    return (
      <div className={styles.alertContainer}>
        <div className={styles.alertContainer_selectHeader}>1</div>
        {total ? (
          <div className={styles.alertContainer_connect} ref={this.TableRef}>
            1111
          </div>
        ) : (
          <div className={styles.alertContainer_empty}>
            <img src={ImageRes.work_empty} />
            <span>暂无数据</span>
          </div>
        )}
        <div className={styles.footer_btn}>
          <Button type="primary" ghost={true} onClick={() => this.btnClick('success')}>
            确认
          </Button>
          <Button type="primary" onClick={() => this.btnClick('clear')}>
            一键清除
          </Button>
        </div>
      </div>
    );
  }
}
