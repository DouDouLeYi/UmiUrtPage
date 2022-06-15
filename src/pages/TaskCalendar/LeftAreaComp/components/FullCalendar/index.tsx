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
import type { CalendarMode } from 'antd/lib/calendar/generateCalendar';

const { Option } = Select;
interface IAppProps {
  taskList: any[];
  onSelectChange: (value: any) => void;
  filterObj: object;
}

interface ICalendarProps {
  startTime: any; // 选择年
  dateType: 'month' | 'year' | string;
  selectFlag: boolean;
  selectFlagWithYear: boolean;
}

const FullCalendar: React.FunctionComponent<IAppProps> = (props) => {
  const { taskList, onSelectChange, filterObj } = props;
  const [state, setState] = useSetState<ICalendarProps>({
    // @ts-ignore
    startTime: filterObj?.startTime,
    dateType: 'month',
    selectFlag: true,
    selectFlagWithYear: true,
  });

  function _handleChangeType(type: string) {
    // 切换时请求
    if (type !== state.dateType) {
      setState({ dateType: type, selectFlagWithYear: true, selectFlag: false });
      onSelectChange && onSelectChange({ ...state, dateType: type });
    }
  }

  function dateFormat(date: moment.Moment, formatStr: string = 'YYYY-MM-DD') {
    return moment(date).format(formatStr);
  }

  function _handleCalendarSelect(date: moment.Moment) {
    if (_.isEqual(dateFormat(date), dateFormat(state.startTime))) {
      setState({ selectFlag: !state.selectFlag });
      onSelectChange &&
        onSelectChange({ ...state, startTime: date, selectFlag: !state.selectFlag });
    }
  }

  function _handleCalendarChange(date: moment.Moment) {
    const paramsObj = {
      ...state,
      startTime: date,
    };
    if (state.dateType === 'month') {
      Object.assign(paramsObj, { selectFlag: true });
    } else {
      // 年视图无反选功能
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

  const onPanelChange = (value: moment.Moment, mode: CalendarMode) => {
    setState({ dateType: mode, startTime: value });
    onSelectChange && onSelectChange({ ...state, dateType: mode, startTime: value });
  };

  const _handleSelect = () => {
    setState({ selectFlag: false });
  };

  const _headerRender = ({ value, type, onChange, onTypeChange }) => {
    const month = value.month();
    const year = value.year();
    return (
      <header className={styles.headerWrap}>
        <section className={styles.date_left}>
          {TYPE_COMP_SELECT.map((item) => {
            return (
              <Select
                key={item.key}
                data-select-type={item.key}
                value={item.key === 'year' ? Number(year) : Number(month)}
                onChange={(newValueT) => {
                  if (item.key === 'year') {
                    const now = value.clone().year(Number(newValueT));
                    onChange(now);
                  } else {
                    const newValue = value.clone();
                    newValue.month(parseInt(String(newValueT), 10));
                    onChange(newValue);
                  }
                  _handleSelect();
                }}
                size="large"
                style={{
                  display: state.dateType === 'year' && item.key === 'month' ? 'none' : '',
                }}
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
                  onTypeChange(item.key);
                  _handleChangeType(item.key);
                }}
              >
                {item.value}
              </div>
            );
          })}
        </section>
      </header>
    );
  };

  return (
    <section className={styles.calendarWrap}>
      <section
        className={`${styles.fullCalendar} ${
          (state.dateType === 'month' ? !state.selectFlag : !state.selectFlagWithYear)
            ? styles.calendarNotSelected
            : ''
        }`}
      >
        <Calendar
          //@ts-ignore
          // mode={state.dateType}
          onChange={_handleCalendarChange}
          dateCellRender={_cellRender}
          monthCellRender={_cellRender}
          data-type={state.dateType}
          onPanelChange={onPanelChange}
          headerRender={_headerRender}
          onSelect={_handleCalendarSelect}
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
