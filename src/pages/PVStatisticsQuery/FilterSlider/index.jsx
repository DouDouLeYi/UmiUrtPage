import React, { useMemo } from 'react';
import cls from 'classnames';
import { Button, DatePicker, Space, message, Tooltip } from 'antd';
import templateAlert from '@/pages/PVStatisticsQuery/FilterSlider/TemplateAlert';
import { useTRState } from '#/utils/trHooks';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  FileTextOutlined,
  FileAddOutlined,
} from '#/utils/antdIcons';
import moment from 'moment';
import { saveTemplate } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import { isEmpty, debounce, cloneDeep } from 'lodash';
import TreePicker from './TreePicker';
import styles from './index.less';
import { checkCountMessage } from '@/pages/PVStatisticsQuery/helper';
import { cacheData } from '@/pages/PVStatisticsQuery/FilterSlider/TreePicker/helper';

export default function FilterSlider(props) {
  const {
    configData = {},
    reinforce = {},
    filterObj,
    onChangeFilter,
    onChangeCollapse,
    initFilterData,
  } = props;
  const TreePickerRef = React.useRef(null);
  const [state, setState] = useTRState({
    collapsed: true,
    selectPriceDate: '',
    filterObj: { ...filterObj },
    selectId: configData?.classifyList?.[0]?.deviceId ?? '',
  });
  const onChangeCollapsed = () => {
    const collapsed = !state.collapsed;
    setState({ collapsed });
    onChangeCollapse(collapsed);
  };
  const onChangeRadio = (n, m) => {
    const startTime = moment().subtract(n?.label || 1, n?.code || 'hours'),
      endTime = moment();
    const newFilterObj = {
      ...state.filterObj,
      [m?.sourceTag]: n?.value || '1hours',
      [`${m?.sourceTag}Desc`]: n?.title || '1小时',
      startTime,
      endTime,
    };
    setState({
      filterObj: newFilterObj,
      selectPriceDate: '',
    });

    if (!_.isEqual(newFilterObj.startTime, startTime)) {
      checkCountMessage(newFilterObj, newFilterObj, state.selectId);
    }
  };
  const disabledDate = (current) => {
    const offsetDays = 2678400 * 1000;
    if (state.selectPriceDate) {
      let selectV = moment(state.selectPriceDate).valueOf();
      return (
        current > moment(new Date(selectV + offsetDays).getTime()).valueOf() ||
        current < moment(new Date(selectV - offsetDays).getTime()).valueOf() ||
        current > moment().endOf('day')
      );
    } else {
      return current > moment().endOf('day');
    }
  };
  const onCalendarChange = (a, b, c) => {
    setState({
      selectPriceDate: c?.range === 'start' ? a[0] : '',
    });

    if (!_.isEqual([state.filterObj.startTime, state.filterObj.endTime], a)) {
      checkCountMessage(state.filterObj, state.filterObj, state.selectId);
    }
  };
  const onTimeChange = (dates) => {
    // TODO: 匹配选项 看是否选择为 1小时 3小时...
    if (Array.isArray(dates)) {
      setState({
        filterObj: {
          ...state.filterObj,
          startTime: dates?.[0],
          endTime: dates?.[1],
          dateType: 'custom',
          dateTypeDesc: '自定义时间',
        },
      });
    } else {
      setState({
        filterObj: {
          ...state.filterObj,
          startTime: moment(dates).subtract(1, state.filterObj.totalTimeType),
          endTime: dates,
          dateType: 'custom',
          dateTypeDesc: '自定义时间',
        },
      });
    }
  };
  const setFilterObj = async (filterObj) => {
    setState({
      filterObj: {
        ...state.filterObj,
        ...filterObj,
      },
    });
  };
  const onClickTemplate = async (code) => {
    const {
      selectedKeysPointObj = {},
      selectedPointKeysPointObj = {},
      selectedPointKeys = [],
      ...rest
    } = state.filterObj?.deviceFilter?.[state.selectId] || {};
    if (
      code === 'SAVE' &&
      !Object.values(state.filterObj?.deviceFilter || {})[0]?.selectedPointKeys?.length
    ) {
      return message.warning('请选择测点');
    }
    const res = await templateAlert.show({ type: code });
    if (code === 'USE' && res.index === 1) {
      const { selectId = '', ...rest } = JSON.parse(res?.data?.otherJson || '{}');
      const obj = {
        deviceFilter: {
          [selectId]: { ...rest },
        },
      };
      await setFilterObj(obj);

      await TreePickerRef?.current?.onChange?.(selectId, true);
    }
    if (code === 'SAVE' && res.index === 1) {
      if (!Object.values(state.filterObj?.deviceFilter || {})[0]?.selectedPointKeys?.length)
        return message.warning('请选择测点');
      if (!res.data) return message.warning('请填写模板名称');
      const data = await saveTemplate({
        name: res.data,
        deviceNumJson: selectedKeysPointObj,
        labelJson: selectedPointKeysPointObj,
        otherJson: JSON.stringify({
          ...rest,
          selectId: state.selectId,
          selectedKeysPointObj,
          selectedPointKeys,
          selectedPointKeysPointObj,
        }),
      });
      if (data?.statusCode === HttpCode.SUCCESS) {
        message.success('保存模板成功');
      } else {
        message.error(data.message || '保存模板失败');
      }
    }
  };
  const setSelectId = (id) => {
    setState({
      selectId: id,
    });
  };
  const onSearch = useMemo(
    () =>
      debounce(() => {
        if (checkCountMessage(state.filterObj, state.filterObj, state.selectId)) return;
        onChangeFilter(state.filterObj);
      }),
    [state.filterObj, state.selectId],
  );

  const onReset = () => {
    Object.keys(cacheData?.equipment || {})?.forEach((k) => {
      cacheData.equipment[k].list = [];
    });
    TreePickerRef?.current?.setSearchText?.();
    TreePickerRef?.current?.onChange?.(configData?.classifyList?.[0]?.deviceId ?? '');
    setState({ filterObj: cloneDeep(initFilterData) });
  };

  const renderTooltipContent = (n) => {
    if (n.sourceTag === 'dateType') {
      return (
        <>
          <div className={styles.item}>
            <div className={styles.title}>
              {/*<img src={n.icon} />*/}
              <span>{n.text}</span>
            </div>
            <div className={styles.value}>{state.filterObj[`${n.sourceTag}Desc`] || '-'}</div>
          </div>
          <div className={styles.item} style={{ marginTop: 5 }}>
            <div />
            <div className={styles.subTitle}>
              <span>{moment(state.filterObj.startTime).format('YYYY.MM.DD HH:mm')}</span>-
              <span>{moment(state.filterObj.endTime).format('YYYY.MM.DD HH:mm')}</span>
            </div>
          </div>
        </>
      );
    }
    if (n.sourceTag === 'deviceFilter') {
      const keys = Object.keys(state.filterObj[n.sourceTag]);
      return keys.map((key, index) => {
        const item = state.filterObj?.[n.sourceTag]?.[key] || {},
          deviceSlide = configData?.classifyList?.filter((c) => c?.deviceId === key)[0];
        return (
          <>
            <div className={styles.groupTitle} key={index}>
              {deviceSlide?.title || ''}
            </div>
            <div
              className={styles.item}
              style={{
                alignItems: item?.selectedKeys?.length > 1 ? 'flex-start' : 'center',
                marginTop: 6,
              }}
            >
              <div className={styles.title}>
                <span style={{ fontSize: '12px' }}>测点:</span>
              </div>
              <div className={styles.value} style={{ color: '#ffffff' }}>
                {item?.selectedKeys?.map((a) => (
                  <div key={a}>
                    {Object.keys(item?.selectedPointKeysPointObj || {})?.map((k, ki) => (
                      <React.Fragment key={k}>
                        <span>
                          {item?.selectedKeysPointObj[a] || '-'}-
                          {item?.selectedPointKeysPointObj[k] || '-'}
                        </span>
                        {ki !== Object.keys(item?.selectedPointKeysPointObj || {})?.length - 1 ? (
                          <span key={k}> / </span>
                        ) : null}
                      </React.Fragment>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            {index !== keys.length - 1 && <div className={styles.line} />}
          </>
        );
      });
    }
    return (
      <div className={styles.item}>
        <div className={styles.title}>
          <img src={n.icon} />
          <span>{n.text}</span>
        </div>
        <div className={styles.value}>{state.filterObj[`${n.sourceTag}Desc`] || '-'}</div>
      </div>
    );
  };

  const renderContent = () => {
    const array = reinforce?.array?.filter((n) => n.showCollapsed) ?? [];
    return (
      <>
        <div
          className={cls({
            [styles.hide]: state.collapsed,
            [styles.show]: !state.collapsed,
          })}
        >
          <div className={styles.menu_button} onClick={onChangeCollapsed}>
            <MenuUnfoldOutlined style={{ fontSize: '17px' }} />
          </div>
          <div className={styles.line} style={{ marginBottom: 38 }} />
          {array.map((n) => {
            const hasVal = !isEmpty(state.filterObj?.[n.sourceTag]);
            return (
              <div key={n.sourceTag} className={styles.menu_item}>
                {hasVal ? (
                  <Tooltip
                    getPopupContainer={(triggerNode) =>
                      triggerNode.parentElement?.parentElement?.parentElement?.parentElement
                    }
                    placement="right"
                    title={<div className={styles.tooltipTitle}>{renderTooltipContent(n)}</div>}
                  >
                    <img src={n.s_icon} />
                  </Tooltip>
                ) : (
                  <img src={n.un_s_icon} />
                )}
              </div>
            );
          })}
        </div>

        <div
          style={{ height: '100%' }}
          className={cls({
            [styles.hide]: !state.collapsed,
            [styles.show]: state.collapsed,
          })}
        >
          <div className={styles.header}>
            <div className={styles.header_title}>{reinforce.title ?? ''}</div>
            <div className={styles.menu_button} onClick={onChangeCollapsed}>
              <MenuFoldOutlined style={{ fontSize: '17px' }} />
            </div>
          </div>
          <div className={styles.line} style={{ marginTop: 0 }} />
          {reinforce?.array?.map((m, mi) => {
            if (m.type === 'line') {
              return <div key={mi} className={styles.line} />;
            }
            if (m.type === 'title') {
              return (
                <div key={mi} className={styles.cell}>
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
                    <div className={styles.cell_title}>
                      {m.icon && (
                        <img
                          style={{ marginRight: 7, verticalAlign: 'baseline' }}
                          src={m.icon}
                          width={m.width || 16}
                          height={m.height || 16}
                        />
                      )}
                      <span>{m.text}</span>
                    </div>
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
                              onChangeRadio(n, m);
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
                      type={state.filterObj.dateType}
                      onTimeChange={onTimeChange}
                      disabledDate={disabledDate}
                      onCalendarChange={onCalendarChange}
                    />
                  ) : null}
                </React.Fragment>
              );
            }
            if (m.type === 'tree') {
              return (
                <TreePicker
                  {...props}
                  {...m}
                  filterObj={state.filterObj}
                  setFilterObj={setFilterObj}
                  setSelectId={setSelectId}
                  key={m.sourceTag}
                  ref={TreePickerRef}
                />
              );
            }
            return null;
          })}
        </div>
      </>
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
        <>
          <div className={styles.line} style={{ marginBottom: 0 }} />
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
              <Button onClick={onReset}>重置</Button>
              <Button type={'primary'} onClick={onSearch}>
                查询
              </Button>
            </Space>
          </div>
        </>
      ) : null}
    </div>
  );
}

function TrDatePicker({
  type,
  onTimeChange,
  startTime,
  endTime,
  disabledDate,
  onOk,
  onCalendarChange,
}) {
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
        onCalendarChange={onCalendarChange}
        format={'YYYY.MM.DD HH:mm:ss'}
        allowClear={false}
        showTime
        disabledDate={disabledDate}
        onOk={onOk}
      />
    );
  };
  return (
    <div className={styles.cell}>
      <div className={styles.timer_picker}>{onRenderPicker()}</div>
    </div>
  );
}
