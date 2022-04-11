import React, { Fragment, PureComponent } from 'react';
import { ImageRes } from '@/assets/img/control/index';
import { env } from '@/pages/CentralizedControl/helper';
import PropTypes from 'prop-types';
import moment from 'moment';
import styles from './index.less';
const TIME = {
  years: [
    { code: 'days', value: '天' },
    { code: 'hours', value: '小时' },
  ],
  months: [
    { code: 'days', value: '天' },
    { code: 'hours', value: '小时' },
  ],
  days: [
    { code: 'days', value: '天' },
    { code: 'hours', value: '小时' },
  ],
  hours: [
    { code: 'hours', value: '小时' },
    { code: 'minutes', value: '分钟' },
  ],
  minutes: [{ code: 'minutes', value: '分钟' }],
};

//暂无数据
export class EmptyData extends PureComponent {
  render() {
    return (
      <div className={styles.empty_style}>
        <img src={ImageRes.empty_data} alt="" />
        暂无处理进度
      </div>
    );
  }
}

//检修人员需要确认的人
export class Affirmpeople extends PureComponent {
  render() {
    const { data } = this.props;
    return (
      <p className={styles.affirmpeople}>
        <font>{data?.userName}</font>
        <span style={{ backgroundColor: data.read ? '#30D485' : '#EC5A5C' }}>
          {data.read ? '已读' : '未读'}
        </span>
      </p>
    );
  }
}

//结束的状态
export class EndStatus extends PureComponent {
  render() {
    return (
      <dl className={styles.end_status}>
        <dt>
          <p style={{ backgroundColor: '#30D485' }}>
            <img src={ImageRes.end_status} alt="" />
          </p>
        </dt>
        <dd>
          <h1>结束</h1>
        </dd>
      </dl>
    );
  }
}

//检修人状态，成功 || 驳回 || 等待确认中
export class ServicePerson extends PureComponent {
  _imgUrl = new Image();
  constructor(props) {
    super(props);
    this._imgUrl.src = ImageRes.default_head;
  }

  setTime = (data = {}, bracket = true) => {
    const updateTime = data?.endTime ? moment(data?.endTime) : moment();
    const createTime = moment(data?.startTime);
    const checkTime = Object.keys(TIME).find((item) =>
      moment.duration(updateTime.diff(createTime)).get(item || 'minutes'),
    );
    const timeStr =
      TIME[checkTime]?.length &&
      TIME[checkTime].map(
        (item) =>
          `${moment.duration(updateTime.diff(createTime)).get(item?.code || 'minutes')}${
            item?.value || ''
          }`,
      );
    if (bracket === false) {
      //这个if是检修人判断的
      return timeStr ? `${timeStr?.join('')}` : '0分钟';
    }
    return timeStr ? `(${timeStr?.join('')})` : '(0分钟)';
  };

  _timeRender = (data) => {
    const { keyIndex } = this.props;
    return (
      <p>
        <span>{moment(data.endTime).format('MM.DD')}</span>
        <span>{moment(data.endTime).local().format('HH:mm')}</span>
        <span>{keyIndex === 0 ? null : this.setTime(data)}</span>
      </p>
    );
  };

  render() {
    const { data = {} } = this.props;
    return (
      <Fragment>
        {data.endTime ? (
          <dl className={styles.service_wrap}>
            <dt>
              <p>
                <img
                  src={
                    data?.userPhoto
                      ? `https://api-${env}.gw-greenenergy.com//annex//${data?.userPhoto}`
                      : this._imgUrl.src
                  }
                  onError={(event) => {
                    event.target.src = ImageRes.default_head;
                  }}
                />
                <span>
                  <img src={ImageRes[data.iconStatus ? 'succeed_status' : 'error_status']} />
                </span>
              </p>
            </dt>
            <dd>
              <h1>{data.userList[0].userName}</h1>
              {this._timeRender(data)}
              <p>
                {data?.approvePost}:{data?.approveStatus}
              </p>
            </dd>
          </dl>
        ) : (
          <div className={styles.wait_wrap}>
            <dl className={styles.affirm_wrap}>
              <dt>
                <p>
                  <img src={ImageRes.affirm_status} />
                  <span>
                    <img src={ImageRes.await_status} alt="" />
                  </span>
                </p>
              </dt>
              <dd>
                <h1>{data?.name}</h1>
                <p>已等待{this.setTime(data, false)}</p>
              </dd>
            </dl>
            <div className={styles.read_wrap}>
              {data.userList?.map((val, index) => (
                <div key={index} className={styles.between_wrap}>
                  <Affirmpeople data={val} />
                </div>
              ))}
            </div>
          </div>
        )}
      </Fragment>
    );
  }
}

//外层节点渲染是故障记录||工作票
export default class Fault extends PureComponent {
  render() {
    const { status = 'unfinished', title = '故障记录', serialNum = '', data = [] } = this.props;
    return (
      <div className={styles.guzhang}>
        <dl>
          <dt>
            <p>
              <img
                src={ImageRes[status === 'unfinished' ? 'shebei_await' : 'shebei_finish']}
                alt=""
              />
              <span>
                <img
                  src={ImageRes[status === 'unfinished' ? 'await_status' : 'succeed_status']}
                  alt=""
                />
              </span>
            </p>
          </dt>
          <dd>
            {title}
            {serialNum === '' ? null : `(${serialNum})`}
          </dd>
        </dl>
        <div
          className={`${styles.inside_wrap} ${
            status === 'unfinished' ? styles.dashedLine : styles.solidLine
          }`}
        >
          {data?.length ? (
            data.map((val, index) => (
              <Fragment key={index}>
                {val.type === 'endNode' ? (
                  <EndStatus status={status} />
                ) : (
                  <ServicePerson data={val} keyIndex={index} />
                )}
              </Fragment>
            ))
          ) : (
            <EmptyData />
          )}
        </div>
      </div>
    );
  }
}

Fault.propTypes = {
  status: PropTypes.string,
  title: PropTypes.string,
  serialNum: PropTypes.string,
  data: PropTypes.array,
  isShow: PropTypes.bool,
};
ServicePerson.propTypes = {
  status: PropTypes.bool,
  data: PropTypes.object,
  keyIndex: PropTypes.number,
};
Affirmpeople.propTypes = {
  data: PropTypes.object,
};
