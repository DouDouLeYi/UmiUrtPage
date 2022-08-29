import React, { Component } from 'react';
import styles from './index.less';
import message from '#/components/Message';
import Empty from '#/components/Empty/index';
import { AlertResult, HttpCode } from '#/utils/contacts';
import { ImageRes } from '@/assets/img/control/index';
import cls from 'classnames';
import { Button, ConfigProvider, Select, Spin, DatePicker, Checkbox } from 'antd';
import {
  getAlertType,
  getDeptHeaderAlertData,
  getAlertExport,
  getAlertEdit,
  getSecurityWarningMessageType,
  getSecurityWarningMessageExport,
  getSecurityWarningMessagePageList,
  oneClickEliminate,
} from '@/services/centralizedControl';
import {
  TABLE_HEADER,
  setTableColumnsType,
  SELECT_LIST_ENUM,
  menuCodeSelectModal,
  menuCodeSelectDataModal,
  BTN_OBJ_ENUM,
  typeKey,
  topTabType,
  topTabTypeDesc,
  chooseLine1,
  chooseLine2,
  pageListHeader,
  pageListColumn,
  levelColor,
} from './helper';
import VMultiGrid from 'react-virtualized/dist/commonjs/MultiGrid';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import Pagination from '@/components/Pagination';
import _ from 'lodash';
import zhCN from 'antd/lib/locale/zh_CN';
import moment from 'moment';
import { downloadHandle } from '#/utils/utils';
import Alert from '#/components/Alert';
import { buttonPermissionsCodeModal } from '@/pages/CentralizedControl/helper';
import { WEIGHT_ENUM } from '@/pages/helper';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';

const { RangePicker } = DatePicker;
const { Option } = Select;

export default class AlertModal extends Component {
  tableParentRef = React.createRef();
  GridRef = React.createRef();
  timer = null;
  slideAverageWidth = 0;
  cache = new VCellMeasurerCache({
    defaultHeight: 44,
    fixedHeight: true,
  });

  constructor(props) {
    super(props);
    this.selectDeptList = Object.values(props?.selectDeptObj || {});
    this.handleSelectList(props);
    let otherActiveAlertInfo = this.handleInitActiveAlertInfo(props);

    this.state = {
      errorMessage: '',
      listMessage: '',
      btnType: '',
      spinLoading: true,
      firstLoading: true,
      listLoading: true,
      confirmedMask: false,
      currentPage: 1,
      pageSize: 100,
      total: 0,
      alertType: {}, // 告警类型
      alertList: [], // 告警列表
      activeAlertInfo: {
        ...otherActiveAlertInfo,
        dept:
          this.selectDeptList?.length === 1
            ? {
                label: this.selectDeptList[0]?.deptNum || '',
                value: this.selectDeptList[0]?.deptName || d?.deptNum || '',
                code: this.selectDeptList[0]?.deptNum || '',
              }
            : {
                label: 'whole',
                value: '全部',
                code: '',
              },
      }, // 选中的筛选条件
      selectedRowKeys: {}, // 选中的告警
      dates: [],
      confirmedObj: {},
      tableBoxSize: {},
      checkAll: false,
      indeterminate: false,
      topActive: props.topActive || topTabType.device,
    };
    this._onResize = this.onResize.bind(this);
  }

  handleInitActiveAlertInfo = (props) => {
    if (props.topActive === topTabType.security) {
      return { success: { code: '0', label: '0', value: '未消除' } };
    }
    return menuCodeSelectDataModal[props?.menuCode] || {};
  };

  handleSelectList = (props) => {
    this.selectList = menuCodeSelectModal[props?.menuCode] || Object.values(SELECT_LIST_ENUM);
    this.selectList = this.selectList.map((s) => {
      let slide = { ...s };
      if (s?.key === 'dept') {
        this.selectDeptList?.forEach((d) => {
          const deptSlide = {
            label: d?.deptNum || '',
            value: d?.deptName || d?.deptNum || '',
            code: d?.deptNum || '',
          };
          slide.list.push(deptSlide);
        });
      }
      if (props.topActive === topTabType.security && s?.key === 'success') {
        slide.list = [
          { code: '', label: 'whole', value: '全部' },
          { code: '1', label: '1', value: '已消除' },
          { code: '0', label: '0', value: '未消除' },
        ];
      }
      return slide;
    });
  };

  async componentDidMount() {
    window.addEventListener('resize', this._onResize, false);
    await this._onInit();
  }

  async componentWillUnmount() {
    clearTimeout(this.timer);
    this.timer = null;
    this.cache.clearAll();
    window.removeEventListener('resize', this._onResize, false);
  }

  _onInit = async () => {
    await this.getAlertType();
    await this.onResize();
  };

  setSlideAverageWidth = () => {
    let sum = 0;
    Object.values(this.cache._columnWidthCache || {})?.forEach((c) => (sum += c));
    let slideWidth = 0,
      isT = sum && sum < this.tableParentRef?.current?.clientWidth;
    if (isT)
      slideWidth =
        (this.tableParentRef?.current?.clientWidth - sum) / this.cache?._columnCount || 11;

    this.slideAverageWidth = slideWidth;
  };

  onResize = () => {
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.setState(
        {
          tableBoxSize: {
            width: this.tableParentRef?.current?.clientWidth || 0,
            height: this.tableParentRef?.current?.clientHeight || 0,
          },
        },
        () => {
          this.setSlideAverageWidth();
        },
      );

      clearTimeout(this.timer);
      this.timer = null;
    }, 300);
  };

  // 系统告警类型
  getAlertType = async () => {
    const { menuCode, selectDeptObj = {} } = this.props;
    let { activeAlertInfo = {}, topActive } = this.state;
    const params = {
      menuCode,
      currentPage: 1,
      size: 1,
      deptNumList:
        activeAlertInfo?.dept?.label === 'whole'
          ? Object.keys(selectDeptObj || {})
          : [activeAlertInfo?.dept?.label || ''],
      beginTime: activeAlertInfo?.time?.beginTime || null,
      endTime: activeAlertInfo?.time?.endTime || null,
      alertTypeList:
        activeAlertInfo?.alertType && activeAlertInfo?.alertType !== 'whole'
          ? [activeAlertInfo?.alertType]
          : [],
      confirmed: activeAlertInfo?.success?.code || '',
      thirdClass: activeAlertInfo?.system !== 'whole' ? activeAlertInfo?.system : '',
    };
    let res = null;
    let key = 'dataList';

    if (topActive === topTabType.security) {
      res = await getSecurityWarningMessageType({
        ...params,
        farmNums: params.deptNumList,
        states: params.confirmed === '' ? [] : [Number(params.confirmed)],
        startTime: params.beginTime,
      });
      key = typeKey[topTabType.security];
      activeAlertInfo.alertType =
        (levelColor[activeAlertInfo.alertType] && activeAlertInfo.alertType) || 'whole';
    } else {
      res = await getAlertType(params);
    }
    if (res && res?.statusCode === HttpCode.SUCCESS && res[key]?.length) {
      const whole = { code: 'whole', name: '全部', num: 0 };
      let obj = { system: { whole: { ...whole } }, alert: { whole: { whole: { ...whole } } } };
      res[key]?.forEach((d) => {
        const { alertTypes = [], ...rest } = d;
        setTableColumnsType(d, 'systemType');
        obj.system[d?.code] = { ...rest };
        obj.system.whole.num += d?.num || 0;
        obj.alert.whole.whole.num += d?.num || 0;

        let alertTypesObj = { whole: { ...whole, num: d?.num || 0 } };

        alertTypes?.forEach((a) => {
          alertTypesObj[a?.code] = { ...a };
          setTableColumnsType(a, 'alertType');
          if (obj.alert.whole[a?.code]) {
            obj.alert.whole[a?.code].num += a?.num || 0;
          } else {
            obj.alert.whole[a?.code] = { ...a };
          }
        });
        obj.alert[d?.code] = alertTypesObj;
      });

      this.setState(
        {
          spinLoading: false,
          alertType: obj,
          activeAlertInfo: {
            system: whole?.code || '',
            alertType: whole?.code || '',
            ...activeAlertInfo,
          },
        },
        () => {
          this.getAlertList();
        },
      );
    } else {
      this.setState({
        spinLoading: false,
        errorMessage: res?.message || '请求接口失败',
      });
    }
  };

  getAlertList = async () => {
    const { selectDeptObj = {}, menuCode = '' } = this.props;
    const { currentPage, pageSize, activeAlertInfo = {}, topActive } = this.state;
    let key = 'alertInfoBodyList';
    const params = {
      deptNumList:
        activeAlertInfo?.dept?.label === 'whole'
          ? Object.keys(selectDeptObj || {})
          : [activeAlertInfo?.dept?.label || ''],
      currentPage,
      menuCode,
      size: pageSize,
      beginTime: activeAlertInfo?.time?.beginTime || null,
      endTime: activeAlertInfo?.time?.endTime || null,
      alertTypeList: activeAlertInfo?.alertType !== 'whole' ? [activeAlertInfo?.alertType] : [],
      confirmed: activeAlertInfo?.success?.code || '',
      thirdClass: activeAlertInfo?.system !== 'whole' ? activeAlertInfo?.system : '',
    };

    let res = null;
    if (topActive === topTabType.security) {
      key = 'dataList';
      res = await getSecurityWarningMessagePageList({
        menuCode: params.menuCode,
        farmNums: params.deptNumList,
        levels: params.alertTypeList,
        states: params.confirmed === '' ? [] : [Number(params.confirmed)],
        endTime: params.endTime,
        startTime: params.beginTime,
        types: params.thirdClass ? [params.thirdClass] : [],
        valid: true,
        currentPage,
        size: pageSize,
      });
    } else {
      res = await getDeptHeaderAlertData(params);
    }
    if (res && res?.statusCode === HttpCode.SUCCESS) {
      let alertList = [
        pageListHeader[topActive] || {
          check: 'all',
          id: '序号',
          deptName: '场站名称',
          thirdclass: '系统',
          alertClassify: '告警分类',
          alertType: '告警等级',
          assetName: '设备名称',
          createTime: '发生时间',
          description: '描述',
          personName: '确认人',
          updateTime: '确认时间',
        },
      ];
      res[key]?.forEach((a) => alertList.push({ ...a, key: a?.id || 0 }));
      this.setState(
        {
          listLoading: false,
          firstLoading: false,
          alertList,
          selectedRowKeys: {},
          checkAll: false,
          indeterminate: false,
          total: res?.total || 0,
        },
        () => {
          this.cache.clearAll();
        },
      );
    } else {
      this.setState(
        {
          listLoading: false,
          firstLoading: false,
          selectedRowKeys: {},
          checkAll: false,
          indeterminate: false,
          listMessage: res?.message || '请求接口失败',
        },
        () => {
          this.cache.clearAll();
        },
      );
    }
    this._onResize();
  };

  alertExport = async () => {
    const { menuCode, selectDeptObj = {} } = this.props;
    const {
      activeAlertInfo = {},
      selectedRowKeys = {},
      topActive,
      pageSize,
      currentPage,
    } = this.state;
    if (Object.keys(selectedRowKeys)?.length > 10000) {
      Alert.show('您导出的数据超过10000条, 请重新导出');
      return;
    }
    const params = {
      alertTypes: activeAlertInfo?.alertType !== 'whole' ? [activeAlertInfo?.alertType] : [],
      beginTime: activeAlertInfo?.time?.beginTime || null,
      confirmed: activeAlertInfo?.success?.code || '',
      deptNums: Object.keys(selectDeptObj || {}),
      endTime: activeAlertInfo?.time?.endTime || null,
      ids: Object.keys(selectedRowKeys),
      menuCode,
      systemType: activeAlertInfo?.system !== 'whole' ? activeAlertInfo?.system : '',
    };
    this.setState({ listLoading: true });
    let res = null;
    if (topActive === topTabType.security) {
      res = await getSecurityWarningMessageExport({
        ids: params.ids,
        menuCode: params.menuCode,
        farmNums: params.deptNums,
        levels: params.alertTypes,
        states: params.confirmed === '' ? [] : [Number(params.confirmed)],
        endTime: params.endTime,
        startTime: params.beginTime,
        types: params.systemType ? [params.systemType] : [],
        valid: true,
        currentPage,
        size: pageSize,
      });
    } else {
      res = await getAlertExport(params);
    }
    this.setState({ listLoading: false });
    if (res && res?.data && res?.data instanceof Blob) {
      const realFileName = res.response.headers.get('content-disposition').split('filename=')[1];
      downloadHandle(res?.data, decodeURI(realFileName));
    } else {
      message.warning('导出失败');
    }
    this.setState({
      selectedRowKeys: {},
      checkAll: false,
      indeterminate: false,
    });
  };

  alertEdit = async (type = '') => {
    const { selectDeptObj, menuCode } = this.props;
    const { selectedRowKeys = {}, topActive, activeAlertInfo } = this.state;
    const params = {
      editType: type || '',
      ids: Object.keys(selectedRowKeys),
    };
    let res = null;
    if (topActive === topTabType.security) {
      res = await oneClickEliminate({
        endTime: activeAlertInfo?.time?.endTime || null,
        farmNums: Object.keys(selectDeptObj || {}),
        ids: params.ids,
        levels: activeAlertInfo?.alertType !== 'whole' ? [activeAlertInfo?.alertType] : [],
        menuCode,
        startTime: activeAlertInfo?.time?.beginTime,
        states: [1],
        types: activeAlertInfo?.system !== 'whole' ? [activeAlertInfo?.system] : [],
      });
    } else {
      res = await getAlertEdit(params);
    }

    if (res && res?.statusCode === HttpCode.SUCCESS) {
      await this.getAlertType();
      if (topActive !== topTabType.security) {
        await this.setConfirmedFun({ key: 'confirmed', type });
      }
    } else {
      message.error(res?.message || '请求接口失败');
    }
    this.setState({
      selectedRowKeys: {},
      checkAll: false,
      indeterminate: false,
    });
  };

  setConfirmedFun = (obj = {}) => {
    const { key = '', type } = obj;
    const { alertList = [], selectedRowKeys = {} } = this.state;
    let _obj = {
      1: {
        ...(BTN_OBJ_ENUM[type]?.obj[type === 'EDIT' ? 0 : 1] || {}),
        tipsObj: {},
      },
      0: {
        ...(BTN_OBJ_ENUM[type]?.obj[type === 'EDIT' ? 1 : 0] || {}),
        tipsObj: {},
      },
    };
    _.map(alertList || [], (_f) => {
      const _slide = selectedRowKeys[_f?.id] ? { ..._f } : {};
      if (JSON.stringify(_slide) === '{}') return;
      const enumObj = BTN_OBJ_ENUM[type]?.obj[_slide[key]];

      if (_obj[enumObj?.typeCode]) {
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

  btnClick = async (type = '', disable) => {
    if (disable) {
      return message.info('请联系管理员获取相关权限');
    }

    const { selectedRowKeys = {}, alertList = [], top } = this.state;
    switch (type) {
      case 'EDIT':
        if (!Object.keys(selectedRowKeys)?.length) return;
        this.setState(
          {
            listLoading: true,
            confirmedMask: true,
            currentPage: 1,
          },
          () => {
            this.alertEdit(type);
          },
        );
        break;
      case 'search':
        this.setState(
          {
            listLoading: true,
            firstLoading: !alertList?.length,
          },
          () => {
            this.getAlertType();
          },
        );
        break;
      case 'export':
        await this.alertExport();
        break;
      case 'DEL':
        if (!Object.keys(selectedRowKeys)?.length) {
          return message.info('请选择清除的告警数据');
        }

        if (this.state.topActive === topTabType.security) {
          let res = await Alert.show('确认清除该告警?');
          if (res.index !== AlertResult.SUCCESS) {
            return;
          }
        }
        this.setState(
          {
            listLoading: true,
            confirmedMask: true,
          },
          () => {
            this.alertEdit(type);
          },
        );
        break;
    }
    this.setState({
      btnType: type,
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
        listLoading: true,
      },
      () => {
        this.getAlertList();
      },
    );
  };

  alertTypeClick = (obj = {}, type = '') => {
    let activeAlertInfo = { ...(this.state.activeAlertInfo || {}) };
    activeAlertInfo[type] = obj?.code || '';
    if (type === 'system') activeAlertInfo.alertType = 'whole';
    this.setState({
      activeAlertInfo,
    });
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

  // 日期选择触发
  changePicker = (momentList, timeList) => {
    let activeAlertInfo = { ...this.state.activeAlertInfo },
      _selectTime = {};
    if (!momentList) {
      _selectTime.beginTime = null;
      _selectTime.endTime = null;
    } else {
      _selectTime.beginTime = moment(timeList[0]).startOf('day').valueOf();
      _selectTime.endTime = moment(timeList[1]).endOf('day').valueOf();
    }
    activeAlertInfo.time = { ..._selectTime };

    this.setState({
      activeAlertInfo,
    });
  };

  // 设置下拉框val
  setSelectVal = (slide) => {
    return this.state.activeAlertInfo[slide?.key]?.value || '';
  };

  onCheckAllChange = (e) => {
    const { alertList = [] } = this.state;
    let selectedRowKeys = {};
    if (e.target.checked) {
      alertList
        ?.filter((s) => s?.check !== 'all')
        ?.forEach((a) => {
          selectedRowKeys[a?.id] = { ...a };
        });
    }
    this.GridRef?.current?.forceUpdateGrids();
    this.setState({
      checkAll: e.target.checked,
      indeterminate: false,
      selectedRowKeys,
    });
  };

  onCheckChange = (obj = {}, e = {}) => {
    const { selectedRowKeys = {}, total = 0 } = this.state;
    let _selectedRowKeys = { ...(selectedRowKeys || {}) };
    if (e?.target?.checked) {
      _selectedRowKeys[obj?.id] = { ...obj };
    } else {
      delete _selectedRowKeys[obj?.id];
    }
    this.GridRef?.current?.forceUpdateGrids();
    const checkListLen = Object.keys(_selectedRowKeys)?.length;
    this.setState({
      checkAll: checkListLen === total,
      indeterminate: !!checkListLen && checkListLen < total,
      selectedRowKeys: _selectedRowKeys,
    });
  };

  // 下拉框触发
  selectHandleChange = (a, b) => {
    const activeAlertInfo = { ...this.state.activeAlertInfo };
    activeAlertInfo[b?.code] = { label: b?.label, value: b?.value, code: b?.id || '' };
    this.setState({
      activeAlertInfo,
    });
  };

  cellRenderer = (obj = {}) => {
    const { columnIndex, key, rowIndex, parent, style } = obj;
    const { alertList = [], selectedRowKeys = {}, indeterminate, checkAll, topActive } = this.state;
    const columnSlide =
        (pageListColumn[topActive] && pageListColumn[topActive][columnIndex]) ||
        TABLE_HEADER[columnIndex] ||
        {},
      dataSlide = alertList[rowIndex] || {};
    let columnList = [];
    if (!rowIndex) {
      columnList = Object.values(dataSlide || {});
    }
    return (
      <VCellMeasurer
        cache={this.cache}
        columnIndex={columnIndex}
        key={key}
        parent={parent}
        rowIndex={rowIndex}
      >
        {!rowIndex ? (
          <div
            key={key}
            style={{
              ...style,
              lineHeight: `${style?.height || 0}px`,
              background: '#454646',
              fontWeight: 'bold',
              padding: !columnIndex ? '0 10px' : '0 4px',
            }}
          >
            {!columnIndex ? (
              <Checkbox
                indeterminate={indeterminate}
                checked={checkAll}
                onChange={this.onCheckAllChange.bind(this)}
                style={{ margin: 'auto' }}
              />
            ) : (
              columnList[columnIndex] || ''
            )}
          </div>
        ) : (
          <div
            key={key}
            style={{
              ...style,
              lineHeight: `${style?.height || 0}px`,
              padding: !columnIndex ? '0 10px' : '0 4px',
              whiteSpace: 'nowrap',
              color:
                WEIGHT_ENUM[dataSlide?.alertType || dataSlide?.warningLevel]?.color ||
                WEIGHT_ENUM.SLIGHT.color,
              background: rowIndex % 2 ? '#3a3a3a' : '#313131',
            }}
          >
            {!columnIndex ? (
              <Checkbox
                onChange={this.onCheckChange.bind(this, dataSlide)}
                style={{ margin: 'auto' }}
                checked={selectedRowKeys[dataSlide?.id]}
                className={styles.checkradio}
              />
            ) : (
              ''
            )}
            {columnSlide?.render
              ? columnSlide?.render(dataSlide[columnSlide?.dataIndex])
              : dataSlide[columnSlide?.dataIndex] || ''}
            {columnSlide?.dataIndex === 'description'
              ? Number(dataSlide?.actived)
                ? '动作'
                : '复归'
              : ''}
          </div>
        )}
      </VCellMeasurer>
    );
  };
  onChangeColumnWidth = (obj = {}) => {
    const { index } = obj;
    let val = !index
      ? this.cache._columnWidthCache[`0-${index}`]
      : this.cache._columnWidthCache[`0-${index}`] + this.slideAverageWidth;
    if (val) {
      return val;
    }
    return 200;
  };
  renderGrid = () => {
    const { alertList = [], tableBoxSize = {} } = this.state;
    return (
      <React.Fragment>
        <div className={styles.alertContainer_connect_tablebody} ref={this.tableParentRef}>
          <AutoSizer disableHeight style={{ width: '100%' }}>
            {({ width }) => {
              return (
                <VMultiGrid
                  ref={this.GridRef}
                  cellRenderer={this.cellRenderer.bind(this)}
                  columnCount={TABLE_HEADER.length || 0}
                  columnWidth={this.onChangeColumnWidth.bind(this)}
                  deferredMeasurementCache={this.cache}
                  fixedColumnCount={1}
                  fixedRowCount={1}
                  height={tableBoxSize?.height || 0}
                  overscanColumnCount={0}
                  overscanRowCount={0}
                  width={width || 0}
                  rowCount={alertList?.length || 0}
                  rowHeight={40}
                />
              );
            }}
          </AutoSizer>
        </div>
      </React.Fragment>
    );
  };

  renderAlertList = () => {
    const {
      listLoading,
      firstLoading,
      listMessage = '',
      total = 0,
      currentPage,
      pageSize,
    } = this.state;
    if (firstLoading) {
      return <Spin className={styles.alert_spin} />;
    }
    if (listMessage || !total) {
      return (
        <Empty
          isLight={true}
          isBorder={false}
          icon={ImageRes.system_error}
          description={listMessage || '暂无数据'}
        />
      );
    }
    return (
      <div className={styles.alertContainer_connect}>
        <Spin wrapperClassName={styles.alertContainer_spin} spinning={listLoading}>
          {this.renderGrid()}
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
        </Spin>
      </div>
    );
  };

  renderScreen = (obj = {}) => {
    const { activeAlertInfo = {} } = this.state;
    switch (obj?.type) {
      case 'select':
        return (
          <div key={obj?.key}>
            <Select
              labelInValue
              value={{ value: `${this.setSelectVal(obj)}` }}
              style={{ width: '100%', fontSize: '14px', color: '#FFFFFF' }}
              onChange={this.selectHandleChange.bind(this)}
              dropdownMatchSelectWidth={true}
              suffixIcon={<i className={`${styles.select_icon}`} />}
              dropdownClassName={`${styles.ass_selectlist_dropDown} ${
                obj?.key === 'success' ? styles.ass_selectlist_sucDropDown : ''
              }`}
              showArrow={true}
            >
              {_.map(obj?.list || [], (ele, ind) => {
                return (
                  <Option
                    key={`${ind}`}
                    value={ele?.value}
                    label={ele?.label}
                    id={ele?.code}
                    code={obj?.key}
                  >
                    {ele?.value || ''}
                  </Option>
                );
              })}
            </Select>
          </div>
        );
        break;
      case 'time':
        const timeTrue =
          (obj?.defaultBeginTime && obj?.defaultEndTime) ||
          (activeAlertInfo?.time?.beginTime && activeAlertInfo?.time?.endTime);
        return (
          <div key={obj?.key} className={styles.asr_picker}>
            <ConfigProvider locale={zhCN}>
              <RangePicker
                dropdownClassName={`${styles.picker_dropDown}`}
                bordered={false}
                defaultValue={
                  timeTrue
                    ? [
                        moment(obj?.defaultBeginTime || activeAlertInfo?.time?.beginTime),
                        moment(obj?.defaultEndTime || activeAlertInfo?.time?.endTime),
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
        );
        break;
    }
  };

  renderHeader = () => {
    const { buttonPermissions } = this.props;
    const { alertType = {}, activeAlertInfo = {}, topActive } = this.state;
    let webExport = false;
    if (topActive === topTabType.security) {
      webExport = !buttonPermissions?.filter((_b) => _b?.menuCode === 'SecurityWarningWebExport')
        ?.length;
    }
    return (
      <div className={styles.alertContainer_header}>
        <div className={styles.alertContainer_header_alert}>
          <div className={styles.aha_left}>
            <div className={styles.aha_left_text}>{chooseLine1[topActive] || '系统'}</div>
            <div className={styles.aha_left_list}>
              {Object.keys(alertType?.system || {})?.map((a) => {
                const slide = alertType?.system[a] || {};
                return (
                  <div
                    key={a}
                    className={`${styles.all_slide} ${
                      activeAlertInfo?.system === slide?.code ? styles.all_activeslide : ''
                    }`}
                    onClick={this.alertTypeClick.bind(this, slide, 'system')}
                  >
                    <span style={{ marginRight: '10px' }}>{slide?.name || ''}</span>
                    {slide?.num || 0}
                  </div>
                );
              })}
            </div>
          </div>
          <div className={styles.aha_right}>
            {this.selectList?.map((s) => {
              return this.renderScreen(s);
            })}
          </div>
        </div>
        <div className={styles.alertContainer_header_alert}>
          <div className={styles.aha_left}>
            <div className={styles.aha_left_text}>{chooseLine2[topActive] || '告警类型'}</div>
            <div className={styles.aha_left_list}>
              {Object.keys(alertType?.alert[activeAlertInfo?.system] || {})?.map((a) => {
                const slide = alertType?.alert[activeAlertInfo?.system][a] || {};
                return (
                  <div
                    key={a}
                    className={`${styles.all_slide} ${
                      activeAlertInfo?.alertType === slide?.code ? styles.all_activeslide : ''
                    }`}
                    onClick={this.alertTypeClick.bind(this, slide, 'alertType')}
                  >
                    <span style={{ marginRight: '10px' }}>{slide?.name || ''}</span>
                    {slide?.num || 0}
                  </div>
                );
              })}
            </div>
          </div>
          <div className={styles.aha_right}>
            <Button
              type="primary"
              className={styles.asr_butCon_button}
              onClick={() => this.btnClick('search')}
            >
              查询
            </Button>
            <Button
              type="primary"
              className={cls({
                [styles.asr_butCon_button]: true,
                [styles.webExportDis]: webExport,
              })}
              onClick={() => this.btnClick('export', webExport)}
            >
              导出
            </Button>
          </div>
        </div>
      </div>
    );
  };

  handleTab = (topActive) => {
    const { spinLoading, firstLoading, listLoading } = this.state;
    if (spinLoading || firstLoading || listLoading) {
      return;
    }

    this.handleSelectList({ ...this.props, topActive });

    let otherActiveAlertInfo = this.handleInitActiveAlertInfo({ ...this.props, topActive });

    this.setState(
      {
        topActive,
        spinLoading: true,
        firstLoading: true,
        listLoading: true,
        activeAlertInfo: {
          ...this.state.activeAlertInfo,
          ...otherActiveAlertInfo,
          system: 'whole',
          alertType: 'whole',
          dept: {
            label: 'whole',
            value: '全部',
            code: '',
          },
          time: {
            beginTime: null,
            endTime: null,
          },
        },
      },
      async () => {
        await this._onInit();
      },
    );
  };

  render() {
    const {
      spinLoading,
      errorMessage = '',
      confirmedMask,
      btnType = '',
      confirmedObj = {},
      activeAlertInfo = {},
      topActive,
    } = this.state;
    const { menuCode = '', buttonPermissions = [], showTopTab } = this.props;
    if (spinLoading) {
      return <Spin className={styles.alert_spin} />;
    }
    if (errorMessage) {
      return (
        <Empty
          isLight={true}
          isBorder={false}
          icon={ImageRes.system_error}
          description={errorMessage}
        />
      );
    }
    const isConfirmedTrue = (Object.values(confirmedObj) || []).sort((a, b) => a?.sort - b?.sort);
    let confirmSum = isConfirmedTrue.reduce(function (prev, cur) {
      return prev?.num || 0 + cur?.num || 0;
    }, 0);
    let clearJurisdiction =
        !buttonPermissions?.filter(
          (_b) => _b?.menuCode === buttonPermissionsCodeModal[menuCode].clear,
        )?.length || activeAlertInfo?.success?.code === '2',
      successJurisdiction =
        !this.props?.buttonPermissions?.filter(
          (_b) => _b?.menuCode === buttonPermissionsCodeModal[menuCode].success,
        )?.length || activeAlertInfo?.success?.code === '2';
    if (topActive === topTabType.security) {
      clearJurisdiction = !buttonPermissions?.filter(
        (_b) => _b?.menuCode === 'SecurityWarningWebEliminate',
      )?.length;
    }
    return (
      <div className={styles.alertContainer}>
        {showTopTab ? (
          <div className={styles.alertContainer_topTab}>
            {Object.keys(topTabType).map((tabItem) => {
              return (
                <span
                  key={tabItem}
                  onClick={() => this.handleTab(topTabType[tabItem])}
                  className={cls({
                    [styles.topTabItem]: true,
                    [styles.topTabItemActive]: topActive === topTabType[tabItem],
                  })}
                >
                  {topTabTypeDesc[topTabType[tabItem]]}
                </span>
              );
            })}
          </div>
        ) : null}

        <div className={styles.alertContainer_auto}>
          {this.renderHeader()}
          <div className={styles.alertContainer_list}>{this.renderAlertList()}</div>
          <div className={styles.footer_btn}>
            {topActive !== topTabType.security ? (
              <Button
                disabled={successJurisdiction}
                type="primary"
                ghost={true}
                className={`${styles.asr_butCon_button} ${
                  successJurisdiction ? styles.button_successNoClick : styles.button_noBack
                }`}
                onClick={() => this.btnClick('EDIT')}
              >
                确认
              </Button>
            ) : null}

            <Button
              type="primary"
              className={`${styles.asr_butCon_button} ${
                clearJurisdiction ? styles.button_clearNoClick : ''
              }`}
              onClick={() => this.btnClick('DEL', clearJurisdiction)}
            >
              一键清除
            </Button>
          </div>

          {confirmedMask && topActive !== topTabType.security ? (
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
                                          {_si === Object.keys(slide?.tipsObj)?.length - 1
                                            ? ''
                                            : ','}
                                        </span>
                                      ) : null}
                                    </p>
                                  );
                                })
                              ) : (
                                <span className={styles.cts_num}>
                                  {slide?.num || 0}条记录
                                  {slide?.num ? (
                                    <span className={styles.cts_num_reason}>
                                      {slide?.tips || ''}
                                    </span>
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
      </div>
    );
  }
}
