import React, { Fragment, PureComponent } from 'react';
import { Spin } from 'antd';
import Fault from './fault';
import { HttpCode } from '#/utils/contacts';
import { ImageRes } from '@/assets/img/control/index';
import { getWorkTrackingDetail } from '@/services/centralized';
import PropTypes from 'prop-types';
import Empty from '#/components/Empty/index';
import { connect } from 'dva';
import styles from './style.less';

export const STATUS_DATA = {
  0: 'unfinished', //故障自己没完成
  1: 'finished', //故障自己完成
  2: 'allFinished', //故障自己和最底下的节点都是完成
};

const WORK_TICKET = {
  1: 'unfinished', //工作票未完成
  2: 'finished', //工作票完成
};

//结束状态
export class OverStatus extends PureComponent {
  render() {
    return (
      <dl className={styles.over_status}>
        <dt>
          <p>
            <img src={ImageRes.shebei_finish} alt="" />
            <span>
              <img src={ImageRes.succeed_status} alt="" />
            </span>
          </p>
        </dt>
        <dd>已完成</dd>
      </dl>
    );
  }
}

@connect(
  ({ PhotovoltaicTV }) => ({
    stationType: PhotovoltaicTV.stationType, //判断是风电场还是光伏场
  }),
  null,
  null,
  { forwardRef: true },
)
//最外层大盒子
class Progress extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      faultList: [], //故障数组
      faultStatus: null, //故障记录的状态
      serialNum: null, //故障记录编号
      worticketList: [], //工作票数组
      errorMsg: '',
      checkEventSlideId: undefined, //事件id
      eventState: '', //事件状态
    };
  }

  onChangeEvent(_obj, isMqtt = false) {
    //isMqtt判断是mqtt实时推得数据还是自己点击的数据
    this.setState(
      {
        serialNum: _obj?.workTicketNum || '',
        checkEventSlideId: _obj.id,
        eventState: _obj.eventType === 'fault' ? '故障记录' : '缺陷记录',
        isLoading: isMqtt ? false : true, //mqtt实时的
      },
      () => {
        this.onFetchData(this.state.checkEventSlideId);
      },
    );
  }
  onFetchData = async (id) => {
    if (id === undefined) return; //如果事件为暂无数据,id是空字符串
    const response = await getWorkTrackingDetail(id, this.props.stationType);
    if (response && response.statusCode === HttpCode.SUCCESS) {
      this.setState({
        checkEventSlideId: id,
        faultList: response?.faultComments?.commentResponses || [],
        faultStatus: response && STATUS_DATA[response?.faultComments?.state],
        serialNum: response?.faultComments?.faultNum,
        worticketList: response?.workTicketComments || [],
        errorMsg: '',
      });
    } else {
      this.setState({
        faultStatus: null,
        worticketList: [],
        faultList: [],
        checkEventSlideId: id,
        errorMsg: response?.message,
      });
    }
    this.setState({ isLoading: false });
  };
  render() {
    const {
      isLoading,
      faultList,
      faultStatus,
      worticketList,
      serialNum,
      checkEventSlideId,
      eventState,
    } = this.state;
    if (checkEventSlideId === undefined) {
      return null;
    }
    const { size = 'small' } = this.props;
    return (
      <div className={styles.tailAfter}>
        {isLoading ? (
          <Spin spinning={isLoading} className={styles.spin} />
        ) : (
          <Fragment>
            <div className={styles.progress_wrap}>
              <div className={styles.title}>处理跟踪</div>
              {faultStatus ? (
                <div style={{ zoom: size === 'large' ? null : '0.75' }}>
                  {
                    <Fault
                      status={faultStatus}
                      data={faultList}
                      serialNum={serialNum}
                      title={eventState}
                    />
                  }
                  {worticketList?.length
                    ? worticketList.map((val, index) => (
                        <Fragment key={index}>
                          <Fault
                            status={WORK_TICKET[val.state]}
                            title="工作票"
                            data={val.commentResponses}
                            serialNum={val.workticketNum}
                          />
                        </Fragment>
                      ))
                    : null}
                  {faultStatus === STATUS_DATA['2'] ? <OverStatus /> : null}
                </div>
              ) : (
                <div style={{ height: '300px' }}>
                  <Empty
                    isLight={true}
                    isBorder={false}
                    icon={ImageRes.work_empty}
                    description="暂无数据"
                  />
                </div>
              )}
            </div>
          </Fragment>
        )}
      </div>
    );
  }
}
Progress.propTypes = {
  size: PropTypes.string,
};

export default Progress;
