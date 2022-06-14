import { useSetState } from 'ahooks';
import { Calendar, Select } from 'antd';
import moment from 'moment';
import * as React from 'react';
import type { IDate } from './helper';
import { FOOTER_TYPE_LIST } from './helper';
import { TYPE_COMP_SELECT } from './helper';
import { DATE_TYPE } from './helper';
import styles from './index.less';

const { Option } = Select;
interface IAppProps {}

interface IState {
  selectedValue: any;
  dateType: 'month' | 'year' | string;
  yearValue: number;
  monthValue: number;
  dayValue: number;
}

const FullCalendar: React.FunctionComponent<IAppProps> = (props) => {
  const [state, setState] = useSetState<IState>({
    selectedValue: new Date(),
    dateType: 'month',
    yearValue: new Date().getFullYear(),
    monthValue: new Date().getMonth() + 1,
    dayValue: new Date().getDate(),
  });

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
    setState({ dateType: type });
  }

  function _handleSelectChange(value: number, _, type: string) {
    // @ts-ignore
    setState({ [type]: value });
    setState({ selectedValue: getDate({ [type]: value }) });
  }

  function _handleCalendarChange(date: moment.Moment) {
    setState({ selectedValue: date });
    const selectedMoment = moment(date).toArray();
    setState({
      yearValue: selectedMoment[0],
      monthValue: selectedMoment[1] + 1,
      dayValue: selectedMoment[2],
    });
  }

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
      <section className={styles.fullCalendar}>
        <Calendar
          mode={state.dateType}
          value={moment(state.selectedValue)}
          onSelect={_handleCalendarChange}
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
