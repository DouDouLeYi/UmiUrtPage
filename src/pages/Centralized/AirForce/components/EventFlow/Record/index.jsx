import React from 'react';
import styles from './index.less';
import InfiniteScroll from 'react-infinite-scroller';
import moment from 'moment';
import WorkPlan from '../../WorkPlan';
import PropTypes from 'prop-types';
import Empty from '#/components/Empty/index';
import { ImageRes } from '@/assets/img/control/index';
import { Spin, List, Tooltip } from 'antd';
import { shpd, STATIC_PARAMS } from '@/pages/Centralized/helper';
import { EVENT_MARKER_LABEL_ICON } from '@/pages/Centralized/AirForce/helper';
import { STATIONTYPE_ENUM } from '@/pages/helper';
import { TIME, EVENT_STATE, DEVICE_TYPE, SECONDARY_HEAD_STATE } from './helper';
import { connect } from 'dva';

@connect(
  ({ global, PhotovoltaicTV }) => ({
    isFull: global.isFull,
    stationType: PhotovoltaicTV.stationType,
  }),
  null,
  null,
  { forwardRef: true },
)
export default class Record extends React.Component {
  constructor(props) {
    super(props);
    this.loading = false;
    this.eventXcArr = [
      STATIC_PARAMS.STATIC_ELIMINATE,
      SECONDARY_HEAD_STATE.one,
      SECONDARY_HEAD_STATE.two,
    ]; //集控的已消除和光伏的已确认 1，已清除 2是一类，都是消除状态
    this.eventWxcArr = [STATIC_PARAMS.STATIC_NOTELIMINATED, SECONDARY_HEAD_STATE.zero]; //集控的未消除和光伏的0是一类，都是未消除
    this.state = {
      activedId: this.props.activedId || 0,
      isDefaultFull: props.isFull,
      eventListObj: this.props.eventListObj || {},
      eventRenderObj: this.props.eventRenderObj || {},
      AirForceList: shpd?.AirForceList || {},
    };
  }

  componentWillUnmount() {
    document.removeEventListener('fullscreenchange', this.onFullscreenchange);
  }

  componentDidMount() {
    this.onFullscreenchange = () => {
      this.setState({
        isDefaultFull: false,
      });
    };
    document.addEventListener('fullscreenchange', this.onFullscreenchange);
  }

  /**
   * 接受上拉加载数据
   * @param eventListObj
   * @param eventRenderObj
   */
  upDateList = (eventListObj = {}, eventRenderObj = {}, isMore = false) => {
    if (!isMore) {
      let _time = Object.keys(eventRenderObj).sort((a, b) => moment(b) - moment(a))[0];
      let _list = [...eventRenderObj[_time][_time].values()];
      _list = _list.sort((a, b) => moment(b?.createAt) - moment(a?.createAt));
      let _activedId = _list[0]?.id || '';

      this.setState({
        activedId: _activedId,
      });
    }
    this.setState({
      eventListObj,
      eventRenderObj,
    });
  };

  // 取消loading
  clearLoading = () => {
    this.loading = false;
  };

  /**
   * 点击异常信息
   *
   * @param slide
   */
  slideClick = (slide = {}) => {
    let _id = slide?.id || '';
    if (_id === this.state.activedId) return;
    this.setState(
      {
        activedId: _id,
      },
      () => {
        this.props.handleChangeSlide(slide);
      },
    );
  };

  /**
   * 展开收起
   *
   * @param ele
   */
  onPut = (ele) => {
    let eventObj = { ...this.state.eventRenderObj };
    eventObj[ele?.time].isOpen = !eventObj[ele?.time]?.isOpen;
    this.setState({
      eventRenderObj: eventObj,
    });
  };

  /**
   * 时间计算
   *
   * @param slide
   * @returns {*|string}
   */
  setTime = (slide = {}) => {
    let updateTime = slide?.updateAt ? moment(slide?.updateAt) : moment();
    let createTime = moment(slide?.createAt);
    let checkTime = Object.keys(TIME).find((item) =>
      moment.duration(updateTime.diff(createTime)).get(item || 'minutes'),
    );

    let timeStr =
      TIME[checkTime]?.length &&
      TIME[checkTime].map((item) => {
        let time = moment.duration(updateTime.diff(createTime)).get(item?.code);
        return `${time || moment.duration(updateTime.diff(createTime)).get('minutes')}${
          time ? item?.value : '分钟'
        }`;
      });

    return timeStr?.join('') || '0分钟';
  };

  /**
   * 上拉加载
   *
   * @returns {Promise<void>}
   */
  handleInfiniteOnLoad = () => {
    this.loading = true;
    this.props.changeUpdata({}, true);
  };

  /**
   * 异常信息左侧上面
   *
   * @param cssName
   * @param slide
   * @returns {*}
   */
  renderRCSLeftT = (cssName = '', slide = {}) => {
    let { pageType, stationType } = this.props;
    let { AirForceList } = this.state;
    let isTabs = pageType === STATIC_PARAMS.STATIC_TABS;
    let _eventS = EVENT_MARKER_LABEL_ICON[slide?.eventType] || '';
    let _deviceDesc = DEVICE_TYPE[slide?.deviceType] || '';
    //风电场需要加 通讯状态：字段，光伏不需要
    const _content = `${AirForceList[slide?.assetNum]?.name || ''}${
      stationType === STATIONTYPE_ENUM.CENTRALIZED ? '：' : ''
    }${slide?.content || ''}`;
    return (
      <div
        className={`${styles[cssName]} ${styles.rcs_left_box} ${
          isTabs ? styles.rcs_left_boxBig : ''
        }`}
      >
        <div className={`${styles.rlb_l} ${styles.rlb_box}`}>
          {isTabs
            ? null
            : _deviceDesc && <span className={`${styles.rlb_l_sb}`}>{_deviceDesc}</span>}
          <Tooltip placement={'topLeft'} title={_content}>
            <span className={`${styles.rlb_l_status} ${isTabs ? styles.rlb_l_status_max : ''}`}>
              {_content}
            </span>
          </Tooltip>
          <i className={`${styles.rlb_l_icon}`} />
        </div>
        {_eventS?.name && (
          <div
            className={`${styles.rlb_r} ${styles.rlb_box}`}
            style={{
              background: _eventS?.color || EVENT_MARKER_LABEL_ICON.fault.color,
              color: slide?.eventType === 'alert' && '#000000',
            }}
          >
            {_eventS?.name || ''}
          </div>
        )}
      </div>
    );
  };

  /**
   * 异常信息左侧下面
   * @param cssName
   * @param slide
   * @returns {*}
   */
  renderRCSLeftB = (cssName = '', slide = {}) => {
    let { pageType } = this.props;
    let isTabs = pageType === STATIC_PARAMS.STATIC_TABS;
    let times = this.setTime(slide);
    let _desc = EVENT_STATE[slide?.eventState || ''];
    let isEle = this.eventXcArr.includes(slide?.eventState);
    return (
      <div
        className={`${styles[cssName]} ${styles.rcs_left_box} ${
          isTabs ? styles.rcs_left_boxBig : ''
        }`}
      >
        <div
          className={`${styles.rlb_l} ${styles.rlb_box}
        ${this.eventXcArr.includes(slide?.eventState) ? styles.rlb_lColor : ''}`}
        >
          <span className={`${styles.rlb_l_time}`}>
            {isEle
              ? slide?.updateAt
                ? moment(slide?.updateAt).format('MM.DD HH:mm')
                : ''
              : slide?.createAt
              ? moment(slide?.createAt).format('MM.DD HH:mm')
              : ''}
          </span>
          {_desc || ''}
          <i
            className={`
          ${
            this.eventXcArr.includes(slide?.eventState)
              ? styles.rlb_l_xcicon
              : this.eventWxcArr.includes(slide?.eventState)
              ? styles.rlb_l_wxcicon
              : ''
          }`}
          />
        </div>
        <div className={`${styles.rlb_r} ${styles.rlb_box}`}>
          {(isEle ? '用时' : '持续') + times}
        </div>
      </div>
    );
  };

  /**
   * 列表渲染
   * @param {object} valList
   * @returns {*}
   */
  renderList = (ele, index) => {
    let { activedId, eventListObj } = this.state;
    let { pageType } = this.props;
    let isTabs = pageType === STATIC_PARAMS.STATIC_TABS;
    let valList = [...(ele[ele?.time]?.values() || [])];
    // if (valList?.length) {
    //   valList.sort((a, b) => moment(b?.createAt) - moment(a?.createAt))
    // }

    return (
      <div className={`${styles.record_content}`} key={`${index}`}>
        <div className={`${styles.record_content_title}`}>
          <span className={`${styles.rct_name}`}>{ele.time.slice(-5)}</span>
          <span className={`${styles.rct_isopen}`} onClick={() => this.onPut(ele)}>
            <i
              className={`${styles.rct_isopen_icon} ${
                ele?.isOpen ? styles.rct_isopen_sqicon : styles.rct_isopen_zkicon
              } ${styles.icon}`}
            />
            {ele?.isOpen ? '收起' : '展开'}({valList?.length})
          </span>
        </div>
        {valList?.length && ele?.isOpen
          ? valList.map((slide, ind) => {
              let slideId = slide?.id >= 0 ? slide?.id : '';
              let isSchedule = eventListObj.get(slideId)?.schedule?.length > 0;
              const _slide = eventListObj.get(slideId) || {};
              return (
                <div
                  className={`
                ${styles.record_content_slide}
                ${activedId === slideId ? styles.record_content_activedSlide : ''}
              `}
                  key={`${ind}`}
                >
                  <div
                    className={`${styles.rcs_left} ${styles.rcs_box} ${
                      isTabs ? styles?.rcs_boxBig : ''
                    }`}
                    onClick={() => this.slideClick(_slide, 'click')}
                  >
                    {this.renderRCSLeftT('rcs_left_top', _slide || {})}
                    {this.renderRCSLeftB('rcs_left_bottom', _slide || {})}
                  </div>
                  <div
                    className={`${styles.rcs_center} ${isSchedule ? styles.rcs_slideCenter : ''}`}
                    onClick={() => this.slideClick(_slide, 'click')}
                  >
                    {isSchedule ? (
                      <span className={`${styles.rcs_center_text}`}>
                        {_slide?.workTicketNum || ''}
                      </span>
                    ) : null}
                  </div>

                  <div
                    className={`${styles.rcs_right} ${styles.rcs_box} ${
                      isTabs ? styles?.rcs_boxBig : ''
                    }`}
                    onClick={() => this.slideClick(_slide, 'click')}
                  >
                    {isSchedule ? (
                      <div
                        className={`${styles.rcs_right_flex} ${isTabs ? styles.rcs_bigRig : ''}`}
                      >
                        <div className={`${styles.flex_box}`}>
                          <WorkPlan
                            schedule={_slide?.schedule || ''}
                            title={_slide?.scheduleDesc || ''}
                            isWidth={pageType === 'tabs' ? false : true}
                          />
                          <span />
                        </div>
                        {_slide?.name && (
                          <div className={`${styles.flex_box}`}>
                            <span />
                            <div className={`${styles.rcs_right_people}`}>
                              <p className={`${styles.rcs_right_people_name}`}>
                                处理人:{_slide?.name || ''}
                              </p>
                              <img
                                className={`${styles.rcs_right_people_head}`}
                                src={`${_slide?.avatar || ''}`}
                                alt={``}
                                onError={(event) => (event.target.src = ImageRes.default_head)}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div
                        className={`${styles.rcs_right_no} ${isTabs ? styles.rcs_right_noBig : ''}`}
                      >
                        <i className={`${styles.rcs_right_no_icon} ${styles.icon}`} />
                        暂无处理进度
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          : null}
      </div>
    );
  };

  render() {
    let { eventRenderObj } = this.state;
    let timeList = Object.keys(eventRenderObj).sort((a, b) => moment(b) - moment(a));
    return (
      <div className={`${styles.record}`}>
        {timeList?.length ? (
          <InfiniteScroll
            initialLoad={false}
            pageStart={0}
            loadMore={this.handleInfiniteOnLoad}
            hasMore={!this.loading}
            useWindow={false}
            threshold={10}
          >
            <List
              dataSource={timeList}
              rowKey={'id'}
              renderItem={(item, index) => (
                <List.Item
                  key={`${item}`}
                  className={`${index === timeList?.length - 1 ? styles.list_after : ''}
                     ${
                       index === timeList?.length - 1 && !eventRenderObj[item]?.isOpen
                         ? styles.list_noBefore
                         : ''
                     }
                  `}
                >
                  {this.renderList(eventRenderObj[item], index)}
                </List.Item>
              )}
            >
              {this.loading && (
                <div className={styles.bottom_spin}>
                  <Spin />
                </div>
              )}
            </List>
          </InfiniteScroll>
        ) : (
          <Empty
            isLight={true}
            isBorder={false}
            icon={ImageRes.work_empty}
            description="暂无数据"
          />
        )}
      </div>
    );
  }
}

Record.propTypes = {
  changeUpdata: PropTypes.func,
  handleChangeSlide: PropTypes.func,
  eventListObj: PropTypes.object,
  eventRenderObj: PropTypes.object,
  pageType: PropTypes.string,
  isFull: PropTypes.any,
  activedId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};
