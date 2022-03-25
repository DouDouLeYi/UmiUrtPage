import React, { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import PropTypes from 'prop-types';
import { Select, Input, DatePicker, Col, Empty, Button, Divider } from 'antd';
import moment from 'moment';
import { toolBarList } from './helper';
import { getAssetList } from '@/services/energyStorageHistoryData';
import { HttpCode } from '#/utils/contacts';
import hocModal from '@/components/ModalHoc';
import SearchPage from '@/components/SearchPage/newIndex.jsx';
import { useSetState, useMount, useUpdateEffect, useUnmount } from 'ahooks';
import styles from './index.less';
import { ImageRes } from '@/assets/img/control/index';
import alert from '#/components/Alert';

const OPEN_SELECT = [
  'reset-asset',
  'ant-select-selector',
  'ant-select-selection-search-input',
  'ant-select-selection-item',
  'ant-select-selection-item-content',
  'ant-select-selection-overflow',
  'ant-select-item-option-content',
  'rc-virtual-list-scrollbar-thumb',
  'ant-select-item ant-select-item-option ant-select-item-option-active ant-select-item-option-selected',
];
const TITLE_SELECT = ['ant-select-selection-item'];

const Option = Select.Option;
const { RangePicker } = DatePicker;

const ToolbarWrap = forwardRef((props, ref) => {
  const { handeleOnSeach } = props;
  const assetOptionRef = useRef();
  const [assetOption, setAssetOption] = useState([]); // 设备数据
  const [state, setState] = useSetState({
    selectList: new window.Map(),
    renderFilterList: [],
    projectData: {},
    classificationData: {},
    activeProjectType: {},
    classification: {},
    classificationPreselectedType: {},
    projectListNum: 0,
    allDataObj: {},
  });
  const [assetValue, setAssetValue] = useState([]);
  const [openAssetSelect, setOpenAssetSelect] = useState(false);
  const [deptNameValue, setDeptNameValue] = useState('');
  const [deptNameWidth, setDeptNameWidth] = useState(130);
  const [assetNumsWidth, aetAssetNumsWidth] = useState(215);
  const [deptNumValue, setDeptNumValue] = useState('');
  const [timeDimensionEnumValue, setTimeDimensionEnumValue] = useState('actual');
  const [rangePickerValue, setRangePickerValue] = useState([
    moment(moment().subtract(1, 'hours')),
    moment(),
  ]);

  /**
   * 获取form表单数据
   */
  const handleChangeVlaue = assetNumsValue => {
    const data = {
      timeDimensionEnum: timeDimensionEnumValue,
      rangePicker: rangePickerValue,
      assetNums: assetNumsValue ? assetNumsValue : assetValue,
      deptNum: deptNumValue,
    };
    handeleOnSeach && handeleOnSeach(data);
  };

  useImperativeHandle(ref, () => {
    return {
      handleChangeVlaue,
    };
  });
  const handleSelector = e => {
    const title = e.target.getAttribute('title');
    if (!OPEN_SELECT.includes(e.target.className)) {
      setOpenAssetSelect(false);
    }
    if (title && TITLE_SELECT.includes(e.target.className)) {
      setOpenAssetSelect(false);
    }
  };

  useMount(() => {
    window.addEventListener('click', handleSelector);
  });
  useUnmount(() => {
    window.removeEventListener('click', handleSelector);
  });

  useUpdateEffect(() => {
    handleChangeVlaue();
  }, [timeDimensionEnumValue, rangePickerValue]);

  useUpdateEffect(() => {
    if (deptNameValue) {
      setDeptNameWidth(40 + deptNameValue.split('').length * 15);
    } else {
      setDeptNameWidth(130);
    }
  }, [deptNameValue]);

  const _getAssetData = async (deptNumValueProp = deptNumValue, echo = false) => {
    const params = {
      assetName: '',
      deptNum: deptNumValueProp || '',
    };
    let res = await getAssetList(params);
    if (!echo) {
      setAssetValue([]);
      setState({
        selectList: [],
      });
    }
    if (res && res.statusCode === HttpCode.SUCCESS) {
      if (res?.data?.length) {
        setAssetOption(res?.data?.length ? [...res.data] : []);
      } else {
        setAssetOption([]);
        setAssetValue([]);
        setState({
          selectList: [],
        });
      }
    } else {
      setAssetValue([]);
      setState({
        selectList: [],
      });
      setAssetOption([]);
    }
  };

  const handleHocModal = () => {
    // 搜索弹框
    hocModal.show(
      {
        title: '',
        fanSlide: {},
        type: '',
        _eventSelectData: {},
        _otherParams: { deptNum: '' },
        _props: {},
        ...(props || {}),
        closeModal: obj => {
          const {
            renderFilterList = [],
            projectData = {},
            classificationData = {},
            activeProjectType = {},
            classification = {},
            classificationPreselectedType = {},
            projectListNum,
            allDataObj = {},
          } = obj;
          setState({
            renderFilterList,
            projectData,
            classificationData,
            activeProjectType,
            classification,
            classificationPreselectedType,
            projectListNum,
            allDataObj,
          });
          const _deptInfo = Object.values(projectData)[0];
          if (deptNumValue !== _deptInfo?.code) {
            _getAssetData(_deptInfo?.code || '');
            handleChangeVlaue([]);
            setDeptNameValue(_deptInfo?.val || '');
            setDeptNumValue(_deptInfo?.code || '');
          }
          hocModal.dismiss(true);
        },
        checkType: 'radio',
        renderFilterList: state.renderFilterList,
        projectData: state.projectData,
        classificationData: state.classificationData,
        activeProjectType: state.activeProjectType,
        classification: state.classification,
        classificationPreselectedType: state.classificationPreselectedType,
        projectListNum: state.projectListNum,
        allDataObj: state.allDataObj,
        requestAddress: {
          data: '/iot-history/historyData/item/show',
          type: '/iot-history/historyData/dept/type',
          his: '/iot-history/historyData/getHistoryRecord',
          del: '/iot-history/historyData/deleteHistoryRecord',
          sea: '/iot-history/historyData/insertHistoryRecord',
        },
      },
      SearchPage,
    );
  };

  //不可选择的日期
  const disabledDate = current => {
    // return current && current > moment().endOf('s');
    const tooLate =
      rangePickerValue[0] &&
      current.diff(rangePickerValue[0], 'houts') > 2 &&
      current &&
      current > moment().endOf('s');
    const tooEarly =
      rangePickerValue[1] &&
      rangePickerValue[1].diff(current, 'houts') > 2 &&
      current &&
      current > moment().endOf('s');
    return tooEarly || tooLate;
  };
  const handleRangs = () => {
    return {
      此刻: [
        moment()
          .endOf('s')
          .subtract(2, 'hours'),
        moment().endOf('s'),
      ],
    };
  };

  const handleAssetValue = (a, b) => {
    const _assetNum = a;
    if (b?.label) {
      const customWidth = 50 + b.label.split('').length * 14;
      aetAssetNumsWidth(customWidth < 215 ? 215 : customWidth);
    } else {
      aetAssetNumsWidth(215);
    }
    let _list = state?.selectList?.size ? new window.Map([...state.selectList]) : new window.Map();
    if (_assetNum === 'all') {
      // quanbu
      //要取消
      if (_list.has(_assetNum)) {
        _list.clear();
      } else {
        assetOption.map(_v => {
          if (!_list.has(_v?.assetNum)) {
            _list.set(_v.assetNum, _v.assetNum);
          }
        });
      }
      // 要全选
    } else {
      // 单个项目
      if (!_list.has(_assetNum)) {
        _list.set(_assetNum, _assetNum);
        if (!_list.has('all') && _list.size + 1 === assetOption.length) {
          _list.set('all', 'all');
        }
      } else {
        _list.delete(_assetNum);
        _list.delete('all');
      }
    }
    let m = [...(_list.values() || [])];
    if (_list.size > 1) {
      _list.delete(m[0]);
    }
    let d = [...(_list.values() || [])];
    setAssetValue(d);
    setState({
      selectList: _list,
    });
  };

  const resetAsset = () => {
    setAssetValue([]);
    setState({
      selectList: [],
    });
    setOpenAssetSelect(true);
  };
  const handleAssetSelect = () => {
    setOpenAssetSelect(false);
    handleChangeVlaue();
  };

  const handleonCalendarChange = (a, b, c) => {
    if (c.range === 'end' && b[0] && b[1]) {
      const isMessage = a[1].diff(a[0], 'minutes') <= 120;
      if (isMessage) {
        setRangePickerValue(a);
      } else {
        alert.error('请选择两个小时之内的时间段');
      }
    }
    if (c.range === 'end' && !b[0] && b[1]) {
      setRangePickerValue([a[1].add(2, 'hours'), a[1]]);
    }
    if (c.range === 'end' && !a) {
      setRangePickerValue([]);
    }
  };

  const iconSolidSelect = () => {
    return (
      <img
        style={{
          width: 8,
          height: 4,
        }}
        src={ImageRes.icon_solid_select}
      />
    );
  };

  const switchItemType = item => {
    item.props = item.props || {};
    switch (item.type) {
      case 'timeDimensionEnum':
        return (
          <Select
            value={timeDimensionEnumValue}
            style={{ width: '100%' }}
            className={styles.common}
            mode={item.mode}
            onChange={e => setTimeDimensionEnumValue(e)}
            placeholder={item.placeholder}
            disabled={item.disabled}
            dropdownClassName={styles.selectlist_timeDimensionEnum}
            width={item.width}
            suffixIcon={iconSolidSelect}
            size={item.size}
          >
            {item?.options?.length
              ? item.options.map((_option, _index) => (
                  <Option key={_index} value={_option.value}>
                    {_option.name}
                  </Option>
                ))
              : null}
          </Select>
        );
      case 'asset':
        return (
          <div className={styles.common}>
            <Select
              size={item.size}
              value={assetValue}
              defaultValue={assetValue}
              style={{ width: '100%' }}
              mode={item.mode}
              maxTagCount="responsive"
              onSelect={handleAssetValue}
              onDeselect={handleAssetValue}
              placeholder={item.placeholder}
              width={item.width}
              showArrow
              // notFoundContent={fetching ? <Spin size="small" /> : null}
              dropdownClassName={styles.selectlist_asset}
              suffixIcon={iconSolidSelect}
              disabled={!deptNumValue}
              showSearch
              filterOption={(input, option) =>
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
              filterSort={(optionA, optionB) =>
                optionA.children.toLowerCase().localeCompare(optionB.children.toLowerCase())
              }
              onFocus={() => setOpenAssetSelect(true)}
              onClick={() => setOpenAssetSelect(true)}
              open={openAssetSelect}
              dropdownRender={menu => {
                if (menu?.props?.options?.length) {
                  return (
                    <div ref={assetOptionRef}>
                      {menu}
                      <Divider style={{ margin: '4px 0' }} />
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'nowrap',
                          padding: 8,
                          justifyContent: 'space-around',
                        }}
                      >
                        <a
                          className="reset-asset"
                          style={{
                            width: 80,
                            borderRadius: '5px',
                            border: '1px solid #fff',
                            textAlign: 'center',
                            lineHeight: '30px',
                            height: '30px',
                            color: '#fff',
                          }}
                          onClick={resetAsset}
                        >
                          重置
                        </a>
                        <Button
                          style={{ width: 80, background: '#18A0FB', borderRadius: '5px' }}
                          type="primary"
                          onClick={() => handleAssetSelect()}
                        >
                          确认
                        </Button>
                      </div>
                    </div>
                  );
                } else {
                  return (
                    <div>
                      <Empty
                        imageStyle={{ height: '80px' }}
                        image={ImageRes.work_empty}
                        description="暂无数据"
                      />
                    </div>
                  );
                }
              }}
            >
              {assetOption?.length ? (
                <>
                  {assetOption.map(_option => (
                    <Option
                      key={_option.assetNum}
                      value={_option.assetNum}
                      label={_option.assetName}
                    >
                      {_option.assetName}
                    </Option>
                  ))}
                </>
              ) : null}
            </Select>
          </div>
        );
      case 'rangePicker':
        return (
          <div className={styles.common}>
            <RangePicker
              allowClear={false}
              value={rangePickerValue}
              defaultValue={item.defaultValue}
              showTime={timeDimensionEnumValue !== 'day'}
              disabledDate={disabledDate}
              onCalendarChange={handleonCalendarChange}
              className={styles.common}
              width={item.width}
              placeholder={item.placeholder}
              ranges={handleRangs()}
              size={item.size}
            />
          </div>
        );
      case 'deptName':
        return (
          <div className={styles.common}>
            <Input
              size={item.size}
              value={deptNameValue}
              readOnly={true}
              placeholder={item.placeholder}
              style={{ width: '100%' }}
              onFocus={handleHocModal}
              className={styles.common}
              suffix={
                <img
                  style={{
                    width: 13,
                    height: 13,
                  }}
                  src={ImageRes.energy_search}
                  onClick={handleHocModal}
                />
              }
            />
          </div>
        );
      default:
        return null;
    }
  };

  const toolBarStyle = item => {
    switch (item.type) {
      case 'deptName':
        return { width: deptNameWidth, minWidth: item.minWidth, marginRight: '10px' };
      case 'asset':
        return { width: assetNumsWidth, minWidth: item.minWidth, marginRight: '10px' };
      default:
        return {
          width: item.width || 180,
          minWidth: item.minWidth,
          maxWidth: item.maxWidth,
          marginRight: '10px',
        };
    }
  };

  return (
    <div className={styles.filterList}>
      {toolBarList && toolBarList.length > 0
        ? toolBarList.map((item, index) => {
            return (
              <Col key={index} style={toolBarStyle(item)}>
                {switchItemType(item)}
              </Col>
            );
          })
        : null}
    </div>
  );
});

ToolbarWrap.propTypes = {
  handeleOnSeach: PropTypes.func,
};

export default ToolbarWrap;
