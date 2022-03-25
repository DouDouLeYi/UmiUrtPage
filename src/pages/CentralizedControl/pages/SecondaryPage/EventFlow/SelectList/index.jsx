import React, { Component } from 'react';
import styles from './index.less';
import PropTypes from 'prop-types';
import { Select, DatePicker, Space } from 'antd';
import { eventSecondSelectCodeModal } from '../helper';
import locale from 'antd/es/date-picker/locale/zh_CN';
import moment from 'moment';
import { currency } from '@/pages/CentralizedControl/js/currency';

const { Option } = Select;
const { RangePicker } = DatePicker;

const getAllNumber = (array, obj) => {
  if (array?.length === 0) return 0;
  if (array?.length === 1) return obj[array[0]] || 0;
  return array
    .map(n => obj[n] || 0)
    .reduce(function(prev, cur) {
      return prev + cur;
    });
};

export default class EventFlow extends Component {
  constructor(props) {
    super(props);
    this.state = {
      eventSelectData: this.props.eventSelectData || {},
      headerDataObj: this.props.headerDataObj || {},
      data: [],
    };
  }

  // 更新头部数据
  upDateList = (headerDataObj = {}) => {
    this.setState({
      headerDataObj,
    });
  };

  /**
   * 下拉选择
   *
   * @param slide
   * @param option
   */
  handleChange = (slide, option) => {
    let _eventSelectData = { ...this.state.eventSelectData },
      _keys = option?.code;
    if (_keys === 'assetType') {
      _eventSelectData = { ...this.state.eventSelectData, assetNum: 'all' };
    }
    _eventSelectData[_keys] = option?.value || '';
    this.setState(
      {
        eventSelectData: _eventSelectData,
      },
      () => {
        this.props.onSelectChange(false, this.state.eventSelectData);
      },
    );
  };

  /**
   * 日期选择
   *
   * @param slide
   * @param times
   */
  changePicker = (slide, times) => {
    let _eventSelectData = { ...this.state.eventSelectData };
    if (!slide) {
      _eventSelectData.beginTime = null;
      _eventSelectData.endTime = null;
    } else {
      _eventSelectData.beginTime = moment(times[0])
        .startOf('day')
        .valueOf();
      _eventSelectData.endTime = moment(times[1])
        .endOf('day')
        .valueOf();
    }
    this.setState(
      {
        eventSelectData: _eventSelectData,
      },
      () => {
        this.props.onSelectChange(false, this.state.eventSelectData);
      },
    );
  };

  /**
   * 禁止选择日期截止到到今天
   *
   * @param current
   * @returns {*|boolean}
   */
  disabledDate(current) {
    return current && current > moment().endOf('day');
  }

  sortFunc = (list = [], key = '') => {
    return list.sort((a, b) => Number(a[key] || 0) - Number(b[key] || 0));
  };

  setSelectValue = () => {
    let { eventSelectData } = this.state;
    let _eventSelectData = { ...eventSelectData };
    if (_eventSelectData?.assetNum === '') {
      _eventSelectData.assetNum = 'all';
    }
    return _eventSelectData;
  };

  _onOptionRender(item, index) {
    let { headerDataObj } = this.state;
    let _list = this.sortFunc(item?.list, 'codeOrder');
    let eventSelectData = this.setSelectValue();
    return (
      <div className={`${styles.selectlist_select}`} key={`${index}`}>
        <Select
          labelInValue
          value={{ value: `${eventSelectData[item.code] || ''}` }}
          style={{ width: '100%', fontSize: '14px', color: '#FFFFFF' }}
          onChange={this.handleChange.bind(this)}
          dropdownMatchSelectWidth={false}
          suffixIcon={<i className={`${styles.select_icon}`} />}
          dropdownClassName={styles.selectlist_dropDown}
          showArrow={true}
        >
          {_list.map((ele, ind) => {
            let number = 0;
            if (ele?.isNumber && !ele.isEquipment) {
              number =
                ele.nType === 'all'
                  ? getAllNumber(ele.parent, headerDataObj)
                  : headerDataObj[ele.nType];
            }
            if (ele?.isEquipment) {
              number = item.list.length - 1;
            }
            const title = ele?.isNumber ? `${ele.title}(${number})` : ele.title;
            return (
              <Option
                className={`${styles.selectlist_select_option}`}
                key={`${ind}`}
                code={item?.code}
                value={ele?.nType}
              >{`${title}`}</Option>
            );
          })}
        </Select>
      </div>
    );
  }

  render() {
    let { eventSelectData } = this.state;
    let { headerList, displaySelectList } = this.props;
    let assetList = [{ nType: 'all', title: '设备', isEquipment: true, isNumber: true }];
    let isTime = displaySelectList.includes(eventSecondSelectCodeModal.time);

    Object.values(currency?.assetObj || {})?.forEach(a =>
      assetList.push({ ...a, title: a?.assetName || '', nType: a?.assetNum || '' }),
    );
    if (assetList.length > 0 && eventSelectData?.assetType !== 'all') {
      assetList = assetList?.map(a => {
        if (a?.nType === 'all' || a?.thirdClass === eventSelectData?.assetType)
          return { ...a, title: a?.assetName || '', nType: a?.assetNum || '' };
      });
    }

    return (
      <div className={`${styles.selectlist}`}>
        {headerList.map((item, index) => {
          return this._onOptionRender(item, index);
        })}
        {assetList.length > 0
          ? this._onOptionRender({ code: 'assetNum', isNumber: false, list: assetList }, 99)
          : null}
        {isTime ? (
          <div className={`${styles.pciker_wrap}`}>
            <i className={`${styles.picker_icon} ${styles.icon}`} />
            <Space direction="vertical" size={12}>
              <RangePicker
                dropdownClassName={`${styles.picker_dropDown}`}
                locale={locale}
                bordered={false}
                defaultValue={
                  eventSelectData?.beginTime && eventSelectData?.endTime
                    ? [moment(eventSelectData?.beginTime), moment(eventSelectData?.endTime)]
                    : null
                }
                onChange={this.changePicker}
                suffixIcon=""
                disabledDate={this.disabledDate}
                allowClear={true}
              />
            </Space>
          </div>
        ) : null}
      </div>
    );
  }
}
EventFlow.propTypes = {
  eventSelectData: PropTypes.object,
  headerDataObj: PropTypes.object,
  displaySelectList: PropTypes.array,
  onSelectChange: PropTypes.func,
  headerList: PropTypes.array,
  EquipmentList: PropTypes.array,
};
