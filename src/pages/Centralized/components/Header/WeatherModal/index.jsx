import React from 'react';
import { Modal, Row, Col } from 'antd';
import TRNotification from '#/utils/notification';
import { ImageRes } from '@/assets/img/control/index';
import moment from 'moment';
import { option_power } from './echarts/windData';
import modalData from './data';
import styles from './style.less';
import PropTypes from 'prop-types';
import * as echarts from 'echarts';

class VesselModalComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isModalVisible: true,
      tabArr: [{ text: '当天' }, { text: '未来七天' }, { text: '自定义' }],
      selectId: 0, //预测风速高亮显的
    };
    this.radarRef = React.createRef();
    this.windRef = React.createRef();
  }

  handleCancel = () => {
    const { onPress } = this.props;
    this.setState({
      isModalVisible: false,
    });
    onPress();
  };

  // update(childNode) { }

  componentDidMount() {
    // const myChart = echarts.init(this.radarRef.current);
    const myChart_power = echarts.init(this.windRef.current);

    // myChart.setOption(option);
    myChart_power.setOption(option_power);
  }

  render() {
    // centered 是否垂直居中
    // visible 对话框是否可见
    // maskStyle 遮罩样式
    const { title, closeIcon } = this.props;
    const { isModalVisible, tabArr, selectId } = this.state;
    return (
      <Modal
        wrapClassName={styles.fullScreenModal_wrap}
        maskClosable={false}
        title={title}
        visible={isModalVisible}
        onCancel={this.handleCancel}
        closeIcon={<img src={closeIcon} id={styles.full_close} />}
        footer={null}
        centered
        width="100%"
        maskStyle={{ backgroundColor: 'rgba(50, 50, 50, 0.9)' }}
      >
        <div id={styles.fullModal_wrap}>
          <div id={styles.wrap_top}>
            <Row>
              <Col span={16}>
                <div id={styles.date_modal}>
                  <dl>
                    <dt>
                      {/* <img src={ImageRes.sun}></img> */}
                      <span>{modalData.text}</span>
                    </dt>
                    <dd>
                      （数据来源于和风天气 更新于{moment(modalData.time).format('YYYY.MM.DD hh:mm')}
                      ）
                    </dd>
                  </dl>
                  <div className={styles.temperature}>{modalData.temperature}°C</div>

                  <div id={styles.windBotm}>
                    <p>
                      <img src={ImageRes.wind} />
                      <span>{modalData.windDirection}</span>
                    </p>
                    <p>
                      <img src={ImageRes.wind_speed} />
                      <span>{modalData.windSpeed}m/s</span>
                    </p>
                  </div>
                </div>
              </Col>
              <Col span={8}>{/* <div id={styles.main} ref={this.radarRef}></div> */}</Col>
            </Row>

            <div id={styles.weather_warning}>
              <dl>
                <dt>
                  <span>{modalData.warning}</span>
                </dt>
                <dd>{modalData.title}</dd>
              </dl>
              <p>{modalData.content}</p>
            </div>
          </div>
          <div id={styles.wrap_botm}>
            <ul>
              {tabArr.map((val, index) => (
                <li key={index} className={index === selectId ? styles.highlight : 'nll'}>
                  {val.text}
                </li>
              ))}
            </ul>
            <div id={styles.wind_power} ref={this.windRef} />
          </div>
        </div>
      </Modal>
    );
  }
}

class FullscreenModal {
  __key__ = '';
  __vesselRef_ = React.createRef();

  show = (params = {}, childNode) => {
    return new Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      this.__key__ = String(Date.now());
      TRNotification.add({
        key: this.__key__,
        content: (
          <VesselModalComponent
            ref={this.__vesselRef_}
            {...params}
            childNode={childNode}
            onPress={(reslt) => {
              TRNotification.remove(this.__key__);
              this.__key__ = '';
              resolve(reslt);
            }}
          />
        ),
        duration: null,
      });
    });
  };

  update = (params) => {
    if (this.__vesselRef_.current) {
      this.__vesselRef_.current.update(params);
    }
  };

  dismiss = () => {
    TRNotification.remove(this.__key__);
    this.__key__ = '';
  };
}
VesselModalComponent.propTypes = {
  onPress: PropTypes.func,
  closeIcon: PropTypes.string,
  title: PropTypes.string,
};

const fullScreenModal = new FullscreenModal();
export default fullScreenModal;
