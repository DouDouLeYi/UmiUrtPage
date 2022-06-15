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
}

interface ICalendarProps {
  selectedValue: any; // 选择年
  dateType: 'month' | 'year' | string;
  selectFlag: boolean;
}

const FullCalendar: React.FunctionComponent<IAppProps> = (props) => {
  const { taskList, onSelectChange } = props;
  const [state, setState] = useSetState<ICalendarProps>({
    selectedValue: moment().startOf('day'),
    dateType: 'month',
    selectFlag: true,
  });

  function _handleChangeType(type: string) {
    // 切换时请求
    if (type !== state.dateType) {
      onSelectChange && onSelectChange({ ...state, dateType: type, selectFlag: true });
    }
  }

  function _handleSelectChange(value: moment.Moment, type: string) {
    // @ts-ignore
    setState({ [type]: value, selectedValue: value });
    onSelectChange({ ...state, selectedValue: value });
  }

  function dateFormat(date: moment.Moment, formatStr: string = 'YYYY-MM-DD') {
    return moment(date).format(formatStr);
  }

  function _handleCalendarChange(date: moment.Moment) {
    const paramsObj = {
      ...state,
      selectedValue: date,
    };
    // 选中是否标识
    if (_.isEqual(dateFormat(date), dateFormat(state.selectedValue))) {
      Object.assign(paramsObj, { selectFlag: !state.selectFlag });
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

  const onPanelChange = (value: moment.Moment, mode: CalendarMode) => {
    setState({ dateType: mode });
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
                    _handleSelectChange(value, item.valueKey);
                  } else {
                    const newValue = value.clone();
                    newValue.month(parseInt(String(newValueT), 10));
                    onChange(newValue);
                    _handleSelectChange(value, item.valueKey);
                  }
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
        className={`${styles.fullCalendar} ${!state.selectFlag ? styles.calendarNotSelected : ''}`}
      >
        <Calendar
          //@ts-ignore
          mode={state.dateType}
          onSelect={_handleCalendarChange}
          dateCellRender={_cellRender}
          monthCellRender={_cellRender}
          data-type={state.dateType}
          onPanelChange={onPanelChange}
          headerRender={_headerRender}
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
