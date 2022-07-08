import React, { Component } from 'react';
import styles from './index.less';
import { Modal } from 'antd';
import TRNotification from '#/utils/notification';
import WeatherEchart from '../../Message/weatherEchart';
import { CloseOutlined } from '#/utils/antdIcons';
import PropTypes from 'prop-types';
import qixiang from '@/assets/img/crystalBall/qixiang.png';
import shidu from '@/assets/img/crystalBall/shidu.png';
import fj from '@/assets/img/crystalBall/fj.png';
import { T_ICON } from './weatherIcon';
import WeatherIcon from '#/components/WeatherIcon';

class PreviewComponent extends Component {
  static defaultProps = {
    overnumber: 1,
    data: [],
  };
  constructor(props) {
    super(props);
    this.state = {
      visible: false,
    };
  }
  componentDidMount() {
    this.setState({
      visible: true,
    });
  }
  _onCancel() {
    const { onPress } = this.props;
    this.setState(
      {
        visible: false,
        isHasOver: false,
      },
      () => {
        onPress(0);
      },
    );
  }
  render() {
    const { data, weatherData, nowTime } = this.props;
    let id = 'son_chart';
    return (
      <Modal
        width={754}
        height={687}
        bodyStyle={{ padding: 0 }}
        centered
        closable={false}
        footer={null}
        // maskClosable={true}
        visible={this.state.visible}
        zIndex={9999}
        onCancel={this._onCancel.bind(this)}
        getContainer={() => document.getElementById('fulldiv')}
      >
        <div className={styles.meteorologicalMessage}>
          <div className={styles.header}>
            <div>
              <img alt="" src={qixiang} />
              气象信息
            </div>
            <CloseOutlined className={styles.close} onClick={this._onCancel.bind(this)} />
          </div>
          <div className={styles.content}>
            <div className={styles.msg}>
              <div className={styles.msgLeft}>
                <div className={styles.weather}>
                  {data?.data?.temperature ? data?.data?.temperature + '°' : '-'}
                  {data?.data?.weatherPath ? (
                    <WeatherIcon
                      style={{
                        fontSize: '64px',
                        marginBottom: '-11px',
                        marginLeft: '18px',
                      }}
                      id={data?.data?.weatherPath?.split('.')[0]}
                    />
                  ) : (
                    ''
                  )}
                  <span>{data?.data?.weather}</span>
                </div>
                <div className={styles.weather2}>
                  <img alt="" src={shidu} />
                  湿度 {data?.data?.humidity ? data?.data?.humidity + '%' : '-'}
                  <span>
                    <img alt="" src={fj} />
                    {data?.data?.windDirectionDescription || ''}
                    {data?.data?.windGrade ? data?.data?.windGrade + '级' : '-'}
                  </span>
                </div>
              </div>
              <div className={styles.msgRight}>
                <p>太阳轨迹</p>
                <p className={styles.time}>
                  日照时长:{' '}
                  {data?.data?.sunshineDuration
                    ? data?.data?.sunshineDuration.replace(':', '时') + '分'
                    : '-'}
                </p>
                <div className={styles.Trajectories}>
                  <WeatherEchart weatherData={{ weatherData, nowTime, id }} />
                </div>
              </div>
            </div>
            <ul className={styles.table}>
              {data.table &&
                data.table.map((item, index) => {
                  return (
                    <li key={index}>
                      <div className={styles.itemContent}>
                        <img alt="" src={T_ICON[item.img]} />
                        <div className={styles.right}>
                          <p className={styles.title}>{item.title}</p>
                          <p className={styles.value}>
                            {item.value}
                            <span>{item.unit}</span>
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
            </ul>
          </div>
        </div>
      </Modal>
    );
  }
}

PreviewComponent.propTypes = {
  onPress: PropTypes.func,
  data: PropTypes.object,
  weatherData: PropTypes.node,
  nowTime: PropTypes.node,
};

class MeteorologicalModal {
  __key__ = '';
  show = (data, weatherData, nowTime, overnumber) => {
    return new Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      this.__key__ = String(Date.now());
      TRNotification.add({
        key: this.__key__,
        content: (
          <PreviewComponent
            data={data}
            weatherData={weatherData}
            nowTime={nowTime}
            overnumber={overnumber}
            onPress={() => {
              TRNotification.remove(this.__key__);
              this.__key__ = '';
              resolve();
            }}
          />
        ),
        duration: null,
      });
    });
  };
}

const meteorologicalModal = new MeteorologicalModal();
export default meteorologicalModal;
