import { useDebounceFn, useDeepCompareEffect } from 'ahooks';
import { Calendar, Select } from 'antd';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import type { IDate } from './helper';
import { MAX_NUMBER } from './helper';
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
  filterObj: {
    startTime: moment.Moment;
    endTime: moment.Moment;
    dateType: CalendarMode;
  };
}

const FullCalendar: React.FunctionComponent<IAppProps> = (props) => {
  const { taskList, onSelectChange, filterObj } = props;
  const [stateTaskList, setState] = useState([]);

  useDeepCompareEffect(() => {
    setState(taskList);
  }, [taskList]);

  useEffect(() => {
    const eleList = document.querySelectorAll('[class~="ant-picker-cell"]');
    if (eleList?.length) {
      eleList.forEach((element) => {
        element.removeAttribute('title'); //移除class特性
      });
    }
  });

  function _handleChangeType(type: string) {
    // 切换时请求
    onPanelChange.run(filterObj.startTime, type, true);
  }
  const getListData = (value: moment.Moment, formatStr: string) => {
    const _taskList = _.keyBy(stateTaskList, 'date');
    const currentList = _.cloneDeep(_taskList[String(moment(value).format(formatStr))]?.data || []);
    const copyList = _.cloneDeep(currentList);
    let hasMore = false;
    if (currentList.length > MAX_NUMBER[filterObj.dateType]) {
      currentList.splice(MAX_NUMBER[filterObj.dateType]);
      hasMore = true;
    }
    return {
      list: currentList,
      hasMore,
      length: copyList?.length,
    };
  };

  const _cellRender = (value: moment.Moment) => {
    let listData: object = {};
    if (_.isEmpty(stateTaskList)) return;
    if (filterObj.dateType === 'month') {
      listData = getListData(value, 'YYYY-MM-DD');
    } else {
      listData = getListData(value, 'YYYY-MM');
    }

    if (listData.list.length) {
      return (
        <>
          <div className={styles[`events_${filterObj.dateType}`]}>
            {listData.list.map((item, i) => {
              let bgStyle = {};
              if (item.status && item.status !== STATUS_OBJ.COMPLETED) {
                bgStyle = { border: `0.8px solid ${FOOTER_TYPE_OBJ[item.type]?.backGround}` };
              } else {
                bgStyle = { background: FOOTER_TYPE_OBJ[item.type]?.backGround };
              }
              return (
                <div
                  key={`${item.type}-${i}`}
                  className={styles[`events_${filterObj.dateType}_item`]}
                  style={bgStyle}
                />
              );
            })}
            <span
              className={styles.textOver}
              style={{
                display: listData.hasMore ? 'inline-block' : 'none',
              }}
            >
              ...
            </span>
          </div>
          <div className={styles.toolTip}>
            <span>任务条数：{listData?.length || 0}</span>
          </div>
        </>
      );
    }
    return null;
  };

  const onPanelChange = useDebounceFn(
    (value: moment.Moment, mode = filterObj.dateType, isMonth = false) => {
      const obj: { startTime?: moment.Moment; endTime?: moment.Moment } = {};
      let isSameDay = filterObj.startTime.isSame(value, mode === 'year' ? 'month' : 'day');
      if (!filterObj.startTime.isSame(filterObj.endTime, 'day') && value.toArray()[2] === 1) {
        isSameDay = false;
      }
      if (!isMonth && mode === 'year' && isSameDay) return;
      if (!isMonth && mode === 'year' && isSameDay) return;
      if (!isMonth && mode == 'month') {
        obj.startTime = moment(value.valueOf()).startOf(isSameDay ? 'month' : 'day');
        obj.endTime = moment(value.valueOf()).endOf(isSameDay ? 'month' : 'day');
      } else if (isMonth || mode === 'year') {
        obj.startTime = moment(value.valueOf()).startOf('month');
        obj.endTime = moment(value.valueOf()).endOf('month');
      }
      onSelectChange && onSelectChange({ ...filterObj, dateType: mode, ...obj });
    },
    {
      wait: 300,
    },
  );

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
                  const mt = moment(value.valueOf());
                  if (item.key === 'year') {
                    mt.year(Number(newValueT));
                  } else {
                    mt.month(Number(newValueT));
                  }
                  onChange(mt);
                  setState([]);
                  onPanelChange.run(mt, filterObj.dateType, true);
                }}
                size="large"
                style={{
                  display: filterObj.dateType === 'year' && item.key === 'month' ? 'none' : '',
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
                className={`${styles.dateItem} ${type === item.key ? styles.dateItem_checked : ''}`}
                key={item.key}
                onClick={() => {
                  if (item.key === filterObj.dateType) return;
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
  let selectFlag = true;
  const granularity = filterObj.dateType === 'month' ? 'day' : 'month';
  if (filterObj.startTime.isSame(filterObj.endTime, granularity)) {
    selectFlag = false;
  }
  return (
    <section className={styles.calendarWrap}>
      <section className={`${styles.fullCalendar} ${selectFlag ? styles.calendarNotSelected : ''}`}>
        <Calendar
          //@ts-ignore
          mode={filterObj.dateType}
          onChange={onPanelChange.run}
          dateCellRender={_cellRender}
          monthCellRender={_cellRender}
          data-type={filterObj.dateType}
          onPanelChange={onPanelChange.run}
          headerRender={_headerRender}
          onSelect={onPanelChange.run}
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
