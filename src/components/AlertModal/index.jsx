import React, { Component } from 'react';
import _ from 'lodash';
import moment from 'moment';
import styles from './index.less';
import Alert from '#/components/Alert';
import zhCN from 'antd/lib/locale/zh_CN';
import Empty from '#/components/Empty/index';
import Pagination from '@/components/Pagination';
import { connect } from 'dva';
import { HttpCode } from '#/utils/contacts';
import { ImageRes } from '@/assets/img/control/index';
import { Table, Button, Select, DatePicker, Spin, ConfigProvider, message } from 'antd';
import {
  TABLE_HEADER,
  SELECT_LIST_ENUM,
  SELECT_SUCCESS_LIST_ENUM,
  BTN_OBJ_ENUM,
  setTableColumnsType,
} from './helper';
import { AlertType, AlertList, AlertListEdit, AlertExport } from '@/services/monitoring';

const { RangePicker } = DatePicker;
const { Option } = Select;

@connect(({ PhotovoltaicTV, global }) => ({
  deptList: _.map(PhotovoltaicTV?.deptList || [], (_d) => {
    return { label: _d?.deptNum || '', value: _d?.deptName || '', deptId: _d?.deptId || 0 };
  }),
  checkDeptList: PhotovoltaicTV?.checkDeptList || [],
  allDeptList: PhotovoltaicTV?.allDeptList || [],
  menuCode: global?.configure?.menuCode || '',
  buttonPermissions: global?.configure?.buttonPermissions,
  disPlay: PhotovoltaicTV?.disPlay || '',
}))
export default class AlertModal extends Component {
  TableRef = React.createRef();
  scrollY = 0;
  constructor(props) {
    super(props);
    this.state = {
      error: false,
      errMessage: '',
      spinLoading: true,
      searchLoading: false,
      confirmedMask: false,
      dataObj: {},
      confirmedObj: {}, // 确认数据
      btnType: '',
      partsList: [], // 筛选列表
      filterObj: {
        dept:
          (props.disPlay === 'all' || props?.checkDeptList?.length > 1
            ? props?.deptList[0]
            : props?.deptList.filter((_p) => _p?.label === props?.checkDeptList[0])[0]) || {},
        success: SELECT_SUCCESS_LIST_ENUM[2] || {},
      }, // 筛选条件
      selectFilterObj: {
        dept:
          (props.disPlay === 'all' || props?.checkDeptList?.length > 1
            ? props?.deptList[0]
            : props?.deptList.filter((_p) => _p?.label === props?.checkDeptList[0])[0]) || {},
        success: SELECT_SUCCESS_LIST_ENUM[2] || {},
      },
      dates: [],
      currentPage: 1, // 当前页
      pageSize: 100,
      total: 0,
      filterList: [],
      selectedRowKeys: [],
      requestObj: this.props?._props?.requestObj || {},
    };
  }

  async componentDidMount() {
    await this._onInit();
  }

  async componentWillUnmount() {}

  _onInit = async () => {
    await this.getAlertType();
    await this.setFilterObj();
    this.scrollY = this.TableRef?.current?.clientHeight - 142;
  };

  // 系统告警类型
  getAlertType = async () => {
    const { filterObj, currentPage, pageSize, requestObj } = this.state;
    const params = {
      beginTime: filterObj?.time?.beginTime || null,
      confirmed: filterObj?.success?.code || null,
      menuCode: this.props.menuCode,
      deptNumList:
        filterObj?.dept?.label === 'all' ? this.props.allDeptList || [] : [filterObj?.dept?.label],
      endTime: filterObj?.time?.endTime || null,
      alertTypes:
        filterObj?.typeCode === 'all' ? null : filterObj?.typeCode ? [filterObj?.typeCode] : [],
      currentPage: currentPage,
      size: pageSize,
      thirdClass: filterObj?.xtCode === 'all' ? null : filterObj?.xtCode,
    };
    let res = await AlertType(requestObj?.type || '', params);
    if (res?.statusCode === HttpCode.SUCCESS && (res?.dataList?.length || false)) {
      let all = { code: 'all', name: '全部', num: 0, alertTypes: [] },
        allAlertType = {};
      _.map(res?.dataList || [], (_d) => {
        let djAlertType = {},
          lxAll = { name: '全部', code: 'all', num: 0 };
        setTableColumnsType(_d, 'systemType');
        _.map(_d?.alertTypes || [], (_a) => {
          setTableColumnsType(_a, 'alertType');
          lxAll.num += Number(_a?.num || 0);
          if (djAlertType[_a?.code]) {
            djAlertType[_a?.code].num += Number(_a?.num || 0);
          } else {
            djAlertType[_a?.code] = { ..._a };
          }
        });
        const _alertTypes = [].concat([{ ...(lxAll || {}) }], Object.values(djAlertType) || []);

        _d.alertTypes = [...(_alertTypes || [])];
        _.map(_alertTypes || [], (_a) => {
          if (allAlertType[_a?.code]) {
            allAlertType[_a?.code].num += Number(_a?.num || 0);
          } else {
            allAlertType[_a?.code] = { ...(_a || {}) };
          }
        });
        all.alertTypes = Object.values(allAlertType) || [];
        all.num += Number(_d?.num || 0);
      });
      const _partsList = [].concat([{ ...(all || {}) }], res?.dataList || []);

      this.setState({
        partsList: _partsList,
      });
    } else {
      this.setState({
        error: !res?.data,
        spinLoading: false,
        partsList: [],
        errMessage: res?.message || '请求数据失败',
      });
    }
  };

  setFilterObj = () => {
    const { partsList } = this.state;
    if (!partsList?.length) return;
    let filterObj = { ...(this.state.filterObj || {}) },
      selectFilterObj = { ...(this.state.selectFilterObj || {}) };
    filterObj.xtCode = partsList[0]?.code || '';
    filterObj.typeCode = partsList[0]?.alertTypes[1]?.code || '';
    selectFilterObj.xtCode = partsList[0]?.code || '';
    selectFilterObj.typeCode = partsList[0]?.alertTypes[1]?.code || '';

    this.setState(
      {
        filterObj,
        selectFilterObj,
      },
      () => {
        this.getAlertList();
      },
    );
  };

  // 告警列表
  getAlertList = async () => {
    const { filterObj, pageSize, currentPage, requestObj } = this.state;
    const params = {
      alertTypeList: filterObj?.typeCode === 'all' ? null : [filterObj?.typeCode],
      beginTime: filterObj?.time?.beginTime || null,
      confirmed: filterObj?.success?.code,
      currentPage: currentPage,
      menuCode: this.props.menuCode,
      endTime: filterObj?.time?.endTime || null,
      size: pageSize,
      thirdClass: filterObj?.xtCode === 'all' ? null : filterObj?.xtCode,
      deptNumList:
        filterObj?.dept?.label === 'all' ? this.props?.allDeptList || [] : [filterObj?.dept?.label],
    };
    let obj = {};
    let res = await AlertList(requestObj?.info || '', params);
    // if(res?.total && !res?.data?.length){
    //   this.setState({
    //     currentPage: 1
    //   }, () => {
    //     this.getAlertList();
    //   });
    //   return;
    // }
    if (res?.statusCode === HttpCode.SUCCESS) {
      _.map(res?.alertInfoBodyList || [], (_d) => {
        obj[_d?.id] = { ..._d };
      });
      this.setState({
        spinLoading: false,
        dataObj: obj || {},
        total: res?.total || 0,
        filterList: _.map(res?.alertInfoBodyList || [], (_d) => {
          return {
            ..._d,
            key: _d?.id || 0,
            description: `${_d?.description ?? ''}${Number(_d?.actived) ? '动作' : '复归'}`,
          };
        }),
        searchLoading: false,
      });
    } else {
      this.setState({
        spinLoading: false,
        error: true,
        total: 0,
        dataObj: {},
        filterList: [],
        errMessage: res?.message || '请求数据失败',
        searchLoading: false,
      });
    }
  };

  // 选中的告警
  onTableChange = (selectedRowKeys) => {
    this.setState({ selectedRowKeys });
  };

  // 点击筛选条件
  screen = async (obj = {}) => {
    let _selectFilterObj = { ...this.state.selectFilterObj };
    const { code } = obj;
    if (code === 'xtCode') {
      _selectFilterObj = {
        ..._selectFilterObj,
        typeCode: obj?._t?.alertTypes[0]?.code || '',
        xtCode: obj?._t?.code || '',
      };
    } else if (code === 'typeCode') {
      _selectFilterObj = {
        ..._selectFilterObj,
        typeCode: obj?._t?.code || '',
      };
    }
    this.setState({
      selectFilterObj: { ..._selectFilterObj },
    });
  };

  // 下拉框触发
  selectHandleChange = (a, b) => {
    const selectFilterObj = { ...this.state.selectFilterObj };
    selectFilterObj[b?.code] = { label: b?.label, value: b?.value, code: b?.id || '' };
    this.setState({
      selectFilterObj,
    });
  };

  // 日期选择触发
  changePicker = (momentList, timeList) => {
    let selectFilterObj = { ...this.state.selectFilterObj },
      _selectTime = {};
    if (!momentList) {
      _selectTime.beginTime = null;
      _selectTime.endTime = null;
    } else {
      _selectTime.beginTime = moment(timeList[0]).startOf('day').valueOf();
      _selectTime.endTime = moment(timeList[1]).endOf('day').valueOf();
    }
    selectFilterObj.time = { ..._selectTime };
    this.setState({
      selectFilterObj,
    });
  };

  // 设置下拉框val
  setSelectVal = (slide) => {
    return this.state.selectFilterObj[slide?.code]?.value || '';
  };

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

  upDataFilterObj = () => {
    this.setState({ filterObj: { ...(this.state.selectFilterObj || {}) }, currentPage: 1 });
  };

  // 按钮点击
  btnClick = async (type = '') => {
    const { filterObj, filterList, selectedRowKeys, requestObj } = this.state,
      typeList = ['query', 'success', 'clear'],
      noClickList = ['success', 'clear'];
    let btnParams = { editType: BTN_OBJ_ENUM[type]?.paramsType || '', ids: [...selectedRowKeys] };
    if (noClickList.includes(type)) {
      if (!selectedRowKeys?.length) return;
      else {
        this.setState({ confirmedMask: true, currentPage: 1 });
      }
    }
    this.setState({ btnType: type, searchLoading: true });
    if (type === 'query') {
      await this.upDataFilterObj();
      await this.getAlertType();
      await this.getAlertList();
    } else if (type === 'success') {
      let res = await AlertListEdit(requestObj?.edit || '', btnParams);
      if (res?.statusCode === HttpCode?.SUCCESS) {
        await this.setConfirmedFun({ key: 'confirmed', type });
        await this.getAlertList();
      } else {
        message.warning(res?.message || '请求数据失败');
      }
    } else if (type === 'clear') {
      let res = await AlertListEdit(requestObj?.edit || '', btnParams);
      if (res?.statusCode === HttpCode?.SUCCESS) {
        await this.setConfirmedFun({ key: 'confirmed', type });
        await this.getAlertType();
        await this.getAlertList();
      } else {
        message.warning(res?.message || '请求数据失败');
      }
    } else if (type === 'export') {
      let list = filterList;
      if (list?.length > 10000) {
        Alert.show('您导出的数据超过10000条, 请重新导出');
        return;
      }
      const params = {
        ids: [...selectedRowKeys],
        alertTypes: filterObj?.typeCode === 'all' ? null : [filterObj?.typeCode],
        beginTime: filterObj?.time?.beginTime || null,
        confirmed: filterObj?.success?.code || '',
        menuCode: this.props.menuCode,
        endTime: filterObj?.time?.endTime || null,
        systemType: filterObj?.xtCode === 'all' ? null : filterObj?.xtCode,
        deptNums:
          filterObj?.dept?.label === 'all'
            ? this.props.allDeptList || []
            : [filterObj?.dept?.label],
      };
      let res = await AlertExport(requestObj?.export || '', params);
      if (res?.statusCode !== HttpCode.SUCCESS) {
        message.warning(res?.message ?? '导出失败');
      }
    }
    if (typeList.includes(type)) {
      this.setState({ selectedRowKeys: [] });
    }
    this.setState({ searchLoading: false });
  };

  setConfirmedFun = (obj = {}) => {
    const { key = '', type } = obj;
    const { filterList, selectedRowKeys } = this.state;
    let _obj = {
      1: {
        ...(BTN_OBJ_ENUM[type]?.obj[type === 'success' ? 0 : 1] || {}),
        tipsObj: {},
      },
      0: {
        ...(BTN_OBJ_ENUM[type]?.obj[type === 'success' ? 1 : 0] || {}),
        tipsObj: {},
      },
    };
    _.map(filterList || [], (_f) => {
      const _slide = selectedRowKeys.includes(_f?.id) ? { ..._f } : {};
      if (JSON.stringify(_slide) === '{}') return;
      const enumObj = BTN_OBJ_ENUM[type]?.obj[_slide[key]];
      if (_obj[enumObj.typeCode]) {
        _obj[enumObj.typeCode].num += 1;
        _obj[enumObj.typeCode].tips = enumObj?.tips || '';
        if (_obj[enumObj.typeCode].tipsObj[_slide[key]]) {
          _obj[enumObj.typeCode].tipsObj[_slide[key]].num += 1;
        } else {
          _obj[enumObj.typeCode].tipsObj[_slide[key]] = { num: 1, tips: enumObj?.tips || '' };
        }
      } else {
        _obj[enumObj.typeCode] = {
          ...(enumObj || {}),
          num: 1,
        };
      }
    });
    this.setState({
      confirmedObj: _obj,
    });
  };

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
        selectedRowKeys: [],
        searchLoading: true,
      },
      () => {
        this.getAlertList();
      },
    );
  };

  // 筛选内容
  renderCheck = (obj = {}) => {
    const { name = '', code = '', num = 0 } = obj?._t || {};
    const { selectFilterObj } = this.state;
    return (
      <div
        key={code}
        className={`
          ${styles.asl_checkBox_slide}
          ${selectFilterObj[obj?.code] === code && styles.asl_checkBox_activeSlide}
        `}
        onClick={() => this.screen(obj)}
      >
        <span className={styles.css_val}>{name || ''}</span>
        <span>{num || 0}</span>
      </div>
    );
  };

  // 告警类型筛选
  renderParts = () => {
    const { partsList, selectFilterObj } = this.state;
    const _partsList = [
      { name: '系统', code: 'xtCode', partsList },
      {
        name: '告警等级',
        code: 'typeCode',
        partsList:
          partsList.filter((_p) => selectFilterObj?.xtCode === _p?.code)[0]?.alertTypes || [],
      },
    ];
    return (
      <div className={styles.alertContainer_selectHeader_left}>
        {_.map(_partsList || [], (slide) => {
          return (
            <div key={slide?.code} className={styles.asl_checkBox}>
              <span className={styles.asl_checkBox_title}>{slide?.name || ''}:</span>
              <div className={styles.asl_checkBox_container}>
                {_.map(slide?.partsList || [], (_t) => {
                  return this.renderCheck({ _t, code: slide?.code || '' });
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // 场站时间选择等
  renderSelect = () => {
    const { selectFilterObj } = this.state;
    const { deptList } = this.props;
    let _SELECT_LIST_ENUM = {};
    if (this.props?._props?.isShowDeptSelectList?.length) {
      _.map(this.props?._props?.isShowDeptSelectList || [], (_t) => {
        if (SELECT_LIST_ENUM[_t]) {
          _SELECT_LIST_ENUM[_t] = { ...(SELECT_LIST_ENUM[_t] || {}) };
        }
      });
    } else {
      _SELECT_LIST_ENUM = { ...(SELECT_LIST_ENUM || {}) };
    }

    return (
      <div className={styles.alertContainer_selectHeader_right}>
        <div className={styles.asr_selectCon}>
          {_.map(Object.values(_SELECT_LIST_ENUM) || [], (_s, _i) => {
            const _list = _s?.code === 'dept' ? deptList : _s?.list;
            return (
              <div className={styles.asr_selectCon_slide} key={_i}>
                <Select
                  labelInValue
                  value={{ value: `${this.setSelectVal(_s)}` }}
                  style={{ width: '100%', fontSize: '14px', color: '#FFFFFF' }}
                  onChange={this.selectHandleChange.bind(this)}
                  dropdownMatchSelectWidth={true}
                  suffixIcon={<i className={`${styles.select_icon}`} />}
                  dropdownClassName={`${styles.ass_selectlist_dropDown} ${
                    _s?.code === 'success' ? styles.ass_selectlist_sucDropDown : ''
                  }`}
                  showArrow={true}
                >
                  {_.map(_list || [], (ele, ind) => {
                    return (
                      <Option
                        className={`${styles.selectlist_select_option}`}
                        key={`${ind}`}
                        value={ele?.value}
                        label={ele?.label}
                        id={ele?.code}
                        code={_s?.code}
                      >
                        {ele?.value || ''}
                      </Option>
                    );
                  })}
                </Select>
              </div>
            );
          })}
          <div className={styles.asr_selectCon_picker}>
            <ConfigProvider locale={zhCN}>
              <RangePicker
                dropdownClassName={`${styles.picker_dropDown}`}
                bordered={false}
                defaultValue={
                  selectFilterObj?.time?.beginTime && selectFilterObj?.time?.endTime
                    ? [
                        moment(selectFilterObj?.time?.beginTime),
                        moment(selectFilterObj?.time?.endTime),
                      ]
                    : null
                }
                onChange={this.changePicker.bind(this)}
                onCalendarChange={(val) => this.setState({ dates: val })}
                suffixIcon=""
                disabledDate={this.disabledDate.bind(this)}
                allowClear={true}
              />
            </ConfigProvider>
          </div>
        </div>
        <div className={styles.asr_butCon}>
          <Button
            type="primary"
            className={styles.asr_butCon_button}
            onClick={() => this.btnClick('query')}
          >
            查询
          </Button>
          <Button
            type="primary"
            className={styles.asr_butCon_button}
            onClick={() => this.btnClick('export')}
          >
            导出
          </Button>
        </div>
      </div>
    );
  };

  render() {
    const {
      error,
      errMessage,
      spinLoading,
      filterList,
      currentPage,
      selectedRowKeys,
      searchLoading,
      confirmedMask,
      confirmedObj,
      pageSize,
      btnType,
      partsList,
      total,
      filterObj,
    } = this.state;
    const isConfirmedTrue = (Object.values(confirmedObj) || []).sort((a, b) => a?.sort - b?.sort);
    let confirmSum = isConfirmedTrue.reduce(function (prev, cur) {
      return prev?.num || 0 + cur?.num || 0;
    }, 0);
    if (spinLoading) {
      return <Spin className={styles.alert_spin} />;
    }
    if (!partsList?.length) {
      return (
        <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
      );
    }
    if (error) {
      return (
        <Empty
          isLight={true}
          isBorder={false}
          icon={ImageRes.system_error}
          description={errMessage || ''}
        />
      );
    }

    const clearJurisdiction =
        !this.props?.buttonPermissions.filter(
          (_b) => _b?.menuCode === this.props?._props?.buttonPermissions?.clear,
        )?.length || filterObj?.success?.code === '2',
      successJurisdiction =
        !this.props?.buttonPermissions.filter(
          (_b) => _b?.menuCode === this.props?._props?.buttonPermissions?.success,
        )?.length || filterObj?.success?.code === '2';
    return (
      <div className={styles.alertContainer}>
        <div className={styles.alertContainer_selectHeader}>
          {this.renderParts()}
          {this.renderSelect()}
        </div>
        {total ? (
          <div className={styles.alertContainer_connect} ref={this.TableRef}>
            <div className={styles.alertContainer_connect_box}>
              <Table
                rowSelection={{
                  selectedRowKeys,
                  onChange: this.onTableChange,
                }}
                columns={TABLE_HEADER}
                dataSource={filterList}
                pagination={{
                  pageSize: pageSize,
                  current: currentPage,
                }}
                locale={{
                  emptyText: () => {
                    return (
                      <Empty
                        isLight={true}
                        isBorder={false}
                        icon={ImageRes.work_empty}
                        description="暂无数据"
                      />
                    );
                  },
                }}
                rowClassName={(record) =>
                  `${styles[record?.alertType] || styles.SLIGHT} ${styles.table_row}`
                }
                scroll={{ x: 'max-content' }}
              />
            </div>
            {/*{*/}
            {/*total <= pageSize ? null :*/}
            <Pagination
              currentPage={currentPage}
              pageSize={pageSize}
              total={total || 0}
              pageSizeOptions={[10, 20, 50, 100, 1000]}
              showQuickJumper={true}
              size="small"
              showSizeChanger={true}
              showSizeText={false}
              paginationChange={this.paginationChange.bind(this)}
            />
            {/*}*/}
          </div>
        ) : (
          <div className={styles.alertContainer_empty}>
            <img src={ImageRes.work_empty} />
            <span>暂无数据</span>
          </div>
        )}
        <div className={styles.footer_btn}>
          <Button
            type="primary"
            className={`${styles.asr_butCon_button} ${styles.button_noBack} ${
              successJurisdiction ? styles.button_successNoClick : ''
            }`}
            ghost={true}
            onClick={() => this.btnClick('success')}
            disabled={successJurisdiction}
          >
            确认
          </Button>
          <Button
            disabled={clearJurisdiction}
            type="primary"
            className={`${styles.asr_butCon_button} ${
              clearJurisdiction ? styles.button_clearNoClick : ''
            }`}
            onClick={() => this.btnClick('clear')}
          >
            一键清除
          </Button>
        </div>
        {searchLoading || confirmedMask ? (
          <div className={styles.alert_mask}>
            {isConfirmedTrue?.length ? (
              <div className={`${styles.alert_mask}`}>
                <div className={styles.alert_mask_box}>
                  <div className={styles.cmb_top}>
                    {_.map(isConfirmedTrue, (_c) => {
                      const slide = { ...(_c || {}) },
                        _enum = BTN_OBJ_ENUM[btnType]?.obj[_c?.code];
                      return (
                        <div
                          className={`${styles.cmb_top_slide} ${
                            !confirmSum ? styles.cmb_top_cenSlide : ''
                          }`}
                          key={_c?.code}
                        >
                          <span
                            className={styles.cts_label}
                            style={{
                              background:
                                _enum?.background || BTN_OBJ_ENUM.success.obj[0].background,
                            }}
                          >
                            {_enum?.text || ''}
                          </span>
                          <div>
                            {Object.keys(slide?.tipsObj)?.length ? (
                              _.map(Object.values(slide?.tipsObj) || [], (_st, _si) => {
                                return (
                                  <p className={styles.cts_num} key={_si}>
                                    {_st?.num || 0}条记录
                                    {_st?.num ? (
                                      <span className={styles.cts_num_reason}>
                                        {_st?.tips || ''}
                                        {_si === Object.keys(slide?.tipsObj)?.length - 1 ? '' : ','}
                                      </span>
                                    ) : null}
                                  </p>
                                );
                              })
                            ) : (
                              <span className={styles.cts_num}>
                                {slide?.num || 0}条记录
                                {slide?.num ? (
                                  <span className={styles.cts_num_reason}>{slide?.tips || ''}</span>
                                ) : null}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div
                    className={styles.cmb_bottom}
                    onClick={() => {
                      this.setState({ confirmedMask: false, confirmedObj: {}, btnType: '' });
                    }}
                  >
                    我知道了
                  </div>
                </div>
              </div>
            ) : (
              <Spin className={styles.alert_mask_spin} />
            )}
          </div>
        ) : null}
      </div>
    );
  }
}
