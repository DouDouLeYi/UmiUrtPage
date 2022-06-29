import React from 'react';
import cls from 'classnames';
import styles from './index.less';
import { Button, DatePicker, Space } from 'antd';
import templateAlert from '@/pages/PVStatisticsQuery/FilterSlider/TemplateAlert';
import { useTRState } from '#/utils/trHooks';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  FileTextOutlined,
  FileAddOutlined,
} from '#/utils/antdIcons';
import moment from 'moment';

export default function FilterSlider(props) {
  const { reinforce = {}, filterObj } = props;
  const [state, setState] = useTRState({
    collapsed: true,
    filterObj: { ...filterObj },
  });
  const onChangeCollapsed = () => {
    setState({ collapsed: !state.collapsed });
  };
  const onChangeRadio = (value, sourceTag, type) => {
    setState({
      filterObj: { ...state.filterObj, [sourceTag]: value },
    });
  };
  const onTimeChange = (dates) => {
    if (Array.isArray(dates)) {
      setState({
        filterObj: { ...state.filterObj, startTime: dates?.[0], endTime: dates?.[1] },
      });
    } else {
      setState({
        filterObj: {
          ...state.filterObj,
          startTime: dates,
          endTime: moment(dates).add(1, filterObj.totalTimeType),
        },
      });
    }
  };
  const onClickTemplate = async (code) => {
    const res = await templateAlert.show({ type: code });
  };
  const renderContent = () => {
    if (!state.collapsed) {
      const array = reinforce?.array.filter((n) => n.isCollapsed) ?? [];
      return (
        <React.Fragment>
          <div className={styles.menu_button} onClick={onChangeCollapsed}>
            <MenuUnfoldOutlined style={{ fontSize: '17px' }} />
          </div>
          <div className={styles.line} />
          {array.map((n, index) => {
            return (
              <div key={`side${index}`} className={styles.menu_item}>
                <img src={n.icon} />
                <div>已选择</div>
              </div>
            );
          })}
        </React.Fragment>
      );
    }
    return (
      <React.Fragment>
        <div className={styles.header}>
          <div className={styles.header_title}>{reinforce.title ?? ''}</div>
          <div className={styles.menu_button} onClick={onChangeCollapsed}>
            <MenuFoldOutlined style={{ fontSize: '17px' }} />
          </div>
        </div>
        <div className={styles.line} style={{ marginRight: '15px' }} />
        {reinforce?.array?.map((m, index) => {
          if (m.type === 'line') {
            return (
              <div
                key={`line${index}`}
                className={styles.line}
                style={{ marginTop: '15px', marginRight: '15px' }}
              />
            );
          }
          if (m.type === 'title') {
            return (
              <div key={m.title} className={styles.cell}>
                <div className={styles.cell_icon_title}>
                  <img src={m.icon} />
                  <span>{m.text}</span>
                </div>
              </div>
            );
          }
          if (['select', 'dataPicker'].includes(m.type)) {
            const currentValue = state.filterObj[m.sourceTag] ?? '';
            return (
              <React.Fragment key={m.sourceTag}>
                <div className={styles.cell}>
                  <div className={styles.cell_title}>{m.text}</div>
                  <div className={styles.cell_right}>
                    {m?.options?.map((n) => {
                      return (
                        <div
                          className={cls({
                            [styles.cell_right_button]: true,
                            [styles.cell_right_button_click]: currentValue === n.value,
                          })}
                          key={n.value}
                          onClick={() => {
                            onChangeRadio(n.value, m.sourceTag, n.type);
                          }}
                        >
                          {n.title}
                        </div>
                      );
                    })}
                  </div>
                </div>
                {m.type === 'dataPicker' ? (
                  <TrDatePicker
                    startTime={state.filterObj.startTime}
                    endTime={state.filterObj.endTime}
                    type={state.filterObj.dataType}
                    onTimeChange={onTimeChange}
                  />
                ) : null}
              </React.Fragment>
            );
          }
          if (m.type === 'tree') {
            return <div className={styles.tree} />;
          }
          return null;
        })}
      </React.Fragment>
    );
  };
  return (
    <div
      className={cls({
        [styles.slider]: true,
        [styles.slider_fold]: !state.collapsed,
      })}
    >
      {renderContent()}
      {state.collapsed ? (
        <div className={styles.line} style={{ marginRight: '15px', marginTop: '15px' }} />
      ) : null}
      {state.collapsed ? (
        <div className={styles.footer}>
          <div
            className={styles.footer_title_button}
            onClick={() => {
              onClickTemplate('USE');
            }}
          >
            <FileTextOutlined className={styles.footer_title_button_icon} />
            <span>使用模板</span>
          </div>
          <div
            className={styles.footer_title_button}
            onClick={() => {
              onClickTemplate('SAVE');
            }}
          >
            <FileAddOutlined className={styles.footer_title_button_icon} />
            <span>保存模板</span>
          </div>
          <div style={{ flex: 1 }} />
          <Space>
            <Button>重置</Button>
            <Button type={'primary'}>查询</Button>
          </Space>
        </div>
      ) : null}
    </div>
  );
}

function TrDatePicker({ type, onTimeChange, startTime, endTime }) {
  const onRenderPicker = () => {
    if (type === 'hours') {
      return (
        <DatePicker.TimePicker
          value={startTime}
          onChange={onTimeChange}
          showNow={false}
          picker={'time'}
          format={'HH'}
          allowClear={false}
        />
      );
    }
    if (['year', 'month', 'day'].includes(type)) {
      return (
        <DatePicker value={startTime} onChange={onTimeChange} picker={type} allowClear={false} />
      );
    }
    return (
      <DatePicker.RangePicker
        value={[startTime, endTime]}
        onChange={onTimeChange}
        format={'YYYY-MM-DD'}
        allowClear={false}
      />
    );
  };
  return <div className={styles.timer_picker}>{onRenderPicker()}</div>;
}
