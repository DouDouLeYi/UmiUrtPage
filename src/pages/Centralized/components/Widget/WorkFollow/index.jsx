import React from 'react';
import BaseComponent from '../BaseComponent';
import { ImageRes } from '@/assets/img/control/index';
import { statistical } from '@/utils/statistical';
import moment from 'moment';
import { isTRDate } from '#/utils/attribute';
import WorkPlan from '@/pages/Centralized/AirForce/components/WorkPlan';
import { connect } from 'dva';
import FanDetail from '@/pages/Centralized/AirForce/components/FanDetail';
import { EQUIPMENT_ENUM } from '@/pages/Centralized/helper';
import BoosterStationModal from '@/pages/Centralized/AirForce/components/BoosterStationModal';
import styles from './index.less';
import { EVENT_CONTROL_ENUM } from '@/pages/Centralized/helper';
const TIME_FORMAT = 'YYYY.MM.DD HH:mm:ss';
import hocModal from '@/components/ModalHoc';

@connect(({ airforce, centralized }) => ({ airforce, centralized }))
export default class WorkFollow extends BaseComponent {
  state = {
    selectId: 0,
  };

  componentDidMount() {
    const { data = [] } = this.props;
    let _index = data.findIndex((val) => val.data.length > 0);
    let result = _index === -1 ? EVENT_CONTROL_ENUM.fault : EVENT_CONTROL_ENUM[data[_index]?.code];
    // this.props.dispatch({
    //   type: 'centralized/onChangeData',
    //   payload: {
    //     eventSeletData: { type: 'tabs', parentTagName: result,secondaryHeadState:'notEliminated' },
    //   },
    // });
    this.changeSelectType(result);
    this.setState({
      selectId: _index === -1 ? 0 : _index,
    });
  }
  timeFromNow = (time, now) => {
    let nowTime = now ? now : new Date().getTime();
    let timeStr = nowTime - time;
    let minutes = timeStr / 1000 / 60;
    if (minutes / 1440 > 1) {
      let day = Math.floor(minutes / 1440);
      let hour = Math.floor((minutes % 1440) / 60);
      let minute = Math.floor(minutes % 1440);
      return hour == 0
        ? '用时' + day + '天' + minute + '分钟'
        : '用时' + day + '天' + hour + '小时';
    } else if (minutes / 60 > 1) {
      let hour = Math.floor(minutes / 60);
      let minute = Math.floor((minutes % 1440) - hour * 60);
      return '用时' + hour + '小时' + minute + '分钟';
    } else if (minutes > 1) {
      return '用时' + minutes.toFixed(0) + '分钟';
    }
  };

  historyShow = () => {
    const {
      deviceStatus,
      title,
      data,
      displaySelectList,
      fanSlide,
      _otherParams,
      _props,
      _eventSelectData,
    } = this.props;
    const { selectId } = this.state;
    if (deviceStatus === EQUIPMENT_ENUM.EQUIPMENT_FAN) {
      hocModal.show(
        {
          title: title + '风机',
          closeIcon: ImageRes.close,
          Comp: FanDetail,
          type: 'workTail',
          fanSlide,
          _eventSelectData: {
            ..._eventSelectData,
            eventState: 'eliminate',
            eventType: data[selectId]?.code || '',
          },
          _otherParams: _otherParams,
          _props: _props,
          displaySelectList,
        },
        FanDetail,
      );
    } else {
      hocModal.show(
        {
          title: '升压站',
          closeIcon: ImageRes.close,
          Comp: BoosterStationModal,
          type: 'workTail',
          _eventSelectData: {
            ..._eventSelectData,
            eventState: 'eliminate',
            eventType: data[selectId]?.code || '',
          },
          _otherParams: _otherParams,
          _props: _props,
          displaySelectList,
        },
        BoosterStationModal,
      );
    }
  };

  changeId = (_index, { code = '' }) => {
    const { data = [] } = this.props;
    statistical('风机/升压站', '点击', '工作跟踪' + data[_index].name);
    this.scrollDiv.scrollTop = 0;
    this.changeSelectType(EVENT_CONTROL_ENUM[code]);
    this.setState({
      selectId: _index,
    });
  };

  unClick = (id) => {
    const {
      title = '',
      deviceStatus,
      data,
      displaySelectList,
      fanSlide,
      _props,
      _otherParams,
      _eventSelectData,
    } = this.props;
    const { selectId } = this.state;
    // rightClick({parentTagName:EVENT_CONTROL_ENUM[data[selectId]?.code]||'',secondaryHeadState:'notEliminated',id,type:'tabs',eventType:val.eventType})
    if (deviceStatus === EQUIPMENT_ENUM.EQUIPMENT_FAN) {
      hocModal.show(
        {
          title: title + '风机',
          closeIcon: ImageRes.close,
          type: 'workTail',
          fanSlide,
          _eventSelectData: {
            ..._eventSelectData,
            eventState: 'notEliminated',
            eventType: data[selectId]?.code || '',
          },
          _otherParams,
          _props: { ..._props, id },
          displaySelectList,
        },
        FanDetail,
      );
    } else {
      hocModal.show(
        {
          title: '升压站',
          closeIcon: ImageRes.close,
          type: 'workTail',
          _eventSelectData: {
            ..._eventSelectData,
            eventState: 'notEliminated',
            eventType: data[selectId]?.code || '',
          },
          _otherParams: _otherParams,
          _props: { ..._props, id },
          displaySelectList,
        },
        BoosterStationModal,
      );
    }
  };
  childRender() {
    const { data = [] } = this.props;
    const { selectId } = this.state;
    let arr = data[selectId]?.data || [];
    arr = arr.filter((val) => val.eventState == 'notEliminated');
    if (arr.length <= 0) {
      return (
        <div className={styles.centerFlex}>
          <img src={ImageRes.work_empty} style={{ width: '90px', height: 'auto' }} />
          <p style={{ fontSize: '12px' }}>暂无数据</p>
        </div>
      );
    }
    return arr.map((val, index) => (
      <div className={styles.cenItem} key={index} onClick={() => this.unClick(val.id, val)}>
        <div className={[styles.lastItem, styles.title].join(' ')}>{val.content}</div>
        <div className={styles.lastItem}>
          {isTRDate(Number(val?.createAt)) ? moment(Number(val.createAt)).format(TIME_FORMAT) : '-'}
        </div>
        <div className={styles.cenFirst}>
          {' '}
          {this.timeFromNow(val?.createAt || '', val?.updateAt || '')}
        </div>
        <div className={styles.cenLast}>
          <WorkPlan schedule={val?.schedule || ''} title={val?.scheduleDesc || ''} isWidth={true} />
        </div>
      </div>
    ));
  }

  _onContentRender() {
    const { selectId } = this.state;
    const { data = [] } = this.props;
    return (
      <div className={styles.containerNext}>
        <div className={styles.cenTop}>
          {data &&
            data.map((val, index) => {
              let num = val.data.filter((cal) => cal.eventState === 'notEliminated')?.length || 0;
              return (
                <div
                  className={selectId == index ? styles.checkBlue : null}
                  key={index}
                  onClick={() => this.changeId(index, val)}
                >
                  {val.name}({num})
                </div>
              );
            })}
        </div>
        <div className={styles.scrollBottom}>
          <div className={styles.cenBottom} ref={(v) => (this.scrollDiv = v)}>
            {this.childRender()}
          </div>
        </div>
        <p className={styles.history}>
          <span onClick={this.historyShow}>查看历史消息</span>
        </p>
      </div>
    );
  }
}
