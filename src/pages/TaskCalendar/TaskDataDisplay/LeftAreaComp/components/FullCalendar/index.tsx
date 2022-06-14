import { useSetState, useUpdateEffect } from 'ahooks';
import { Calendar, Select } from 'antd';
import moment from 'moment';
import React, { useEffect } from 'react';
import type { IDate } from './helper';
import { STATUS_OBJ } from './helper';
import { FOOTER_TYPE_OBJ } from './helper';
import { FOOTER_TYPE_LIST } from './helper';
import { TYPE_COMP_SELECT } from './helper';
import { DATE_TYPE } from './helper';
import _ from 'lodash';
import styles from './index.less';

const { Option } = Select;
interface IAppProps {
  taskList: any[];
  onSelectChange: (value: any) => void;
  calendarObj: ICalendarProps;
}

interface ICalendarProps {
  selectedValue: any; // 选择年
  dateType: 'month' | 'year' | string;
  yearValue: number;
  monthValue: number;
  dayValue: number;
  selectFlag: boolean;
}

const FullCalendar: React.FunctionComponent<IAppProps> = (props) => {
  const { taskList, onSelectChange } = props;
  const [state, setState] = useSetState<ICalendarProps>({});

  useEffect(() => {
    // @ts-ignore
    setState({ ...props?.calendarObj });
  }, []);

  useUpdateEffect(() => {
    setState({ ...props?.calendarObj });
  }, [props?.calendarObj]);

  function getDate(params: any) {
    const dateObj: object = {
      yearValue: state.yearValue,
      monthValue: state.monthValue,
      dayValue: state.dayValue,
    };
    Object.assign(dateObj, params);

    return moment(`${dateObj?.yearValue}-${dateObj?.monthValue}-${dateObj?.dayValue}`);
  }

  function _handleChangeType(type: string) {
    // 切换时请求
    if (type !== state.dateType) {
      onSelectChange && onSelectChange({ ...state, dateType: type, selectFlag: true });
    }
  }

  function _handleSelectChange(value: number, _, type: string) {
    // @ts-ignore
    setState({ [type]: value, selectedValue: getDate({ [type]: value }) });
    onSelectChange({ ...state, [type]: value, selectedValue: getDate({ [type]: value }) });
  }

  function _handleCalendarChange(date: moment.Moment) {
    const selectedMoment = moment(date).toArray();
    const paramsObj = {
      selectedValue: date,
      yearValue: selectedMoment[0],
      monthValue: selectedMoment[1] + 1,
      dayValue: selectedMoment[2],
    };
    // 选中是否标识
    if (_.isEqual(selectedMoment, moment(state.selectedValue).toArray())) {
      Object.assign(paramsObj, { selectFlag: false });
    } else {
      Object.assign(paramsObj, { selectFlag: true });
    }
    setState(paramsObj);
    onSelectChange && onSelectChange(paramsObj);
  }

  const getListData = (value: moment.Moment, formatStr: string) => {
    const _taskList = _.keyBy(taskList, 'date');
    return _taskList[String(moment(value).format(formatStr))]?.dataList || [];
  };

  const _cellRender = (value: moment.Moment) => {
    let listData: any = [];
    if (state.dateType === 'month') {
      listData = getListData(value, 'YYYY-MM-DD');
    } else {
      listData = getListData(value, 'YYYY-MM');
    }

    if (listData.length) {
      return (
        <div className={styles[`events_${state.dateType}`]}>
          {listData.map((item, i) => {
            let bgStyle = {};
            if (item.status && item.status === STATUS_OBJ.UNDONE) {
              bgStyle = { border: `0.8px solid ${FOOTER_TYPE_OBJ[item.type]?.backGround}` };
            } else {
              bgStyle = { background: FOOTER_TYPE_OBJ[item.type]?.backGround };
            }
            return (
              <div
                key={`${item.type}-${i}`}
                className={styles[`events_${state.dateType}_item`]}
                style={bgStyle}
              />
            );
          })}
        </div>
      );
    }
  };

  return (
    <section className={styles.calendarWrap}>
      <header className={styles.headerWrap}>
        <section className={styles.date_left}>
          {TYPE_COMP_SELECT.map((item) => {
            return (
              <Select
                key={item.key}
                data-select-type={item.key}
                value={state[item.valueKey]}
                onChange={(newValue, _) => {
                  _handleSelectChange(newValue, _, item.valueKey);
                }}
                size="large"
                style={{ display: state.dateType === 'year' && item.key === 'month' ? 'none' : '' }}
              >
                {item.options.map((option) => {
                  return (
                    <Option value={option.key} key={option.key}>
                      {option.title}
                    </Option>
                  );
                })}
              </Select>
            );
          })}
        </section>
        <section className={styles.radio_right}>
          {DATE_TYPE.map((item: IDate) => {
            return (
              <div
                className={`${styles.dateItem} ${
                  state.dateType === item.key ? styles.dateItem_checked : ''
                }`}
                key={item.key}
                onClick={() => {
                  _handleChangeType(item.key);
                }}
              >
                {item.value}
              </div>
            );
          })}
        </section>
      </header>
      <section
        className={`${styles.fullCalendar} ${!state.selectFlag ? styles.calendarNotSelected : ''}`}
      >
        <Calendar
          mode={state.dateType}
          value={moment(state.selectedValue)}
          onSelect={_handleCalendarChange}
          dateCellRender={_cellRender}
          monthCellRender={_cellRender}
          data-type={state.dateType}
        />
      </section>
      <section className={styles.footer}>
        {FOOTER_TYPE_LIST.map((item) => {
          return (
            <div className={styles.typeItem} key={item.key}>
              <div
                style={{ background: item.backGround }}
                className={styles.circle}
                data-circle-key={item.key}
              />
              <span>{item.title}</span>
            </div>
          );
        })}
      </section>
    </section>
  );
};

export default FullCalendar;
