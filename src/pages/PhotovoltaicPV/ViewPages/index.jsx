/* eslint-disable react/prop-types */
import React, { Component } from 'react';
import styles from './index.less';
import PV from '../PV';
import { connect } from 'dva';
import { Debounce } from '#/utils/utils';
import { OPERATE_ENUM } from '../helper';
import { toggleFull, isFullscreen } from '@/utils/useFullscreen';

const FS_CHANGE = ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange'];
@connect(
  ({ PhotovoltaicTV }) => ({
    deptId: PhotovoltaicTV?.deptId,
    deptNum: PhotovoltaicTV?.deptNum,
  }),
  null,
  null,
  { forwardRef: true },
)
export default class ViewPages extends Component {
  photovoltaic = React.createRef();
  constructor(props) {
    super(props);
    this.state = {
      optionPageType: OPERATE_ENUM.OPERATE_PHOTOVOLTAIC,
      isFullscreenD: false,
    };
  }

  componentDidMount() {
    this._onInit();

    FS_CHANGE.forEach((item) => {
      window.addEventListener(item, () => this.setFullscreen());
    });
  }

  componentWillUnmount() {
    FS_CHANGE.forEach((item) => {
      window.removeEventListener(item, () => this.setFullscreen());
    });
  }

  _upDataOption = (obj = {}) => {
    this.setState({
      optionPageType: obj?.deptViewType || '',
    });
  };

  _onInit = () => {
    const { optionPageType } = this.props;
    this.setState({
      optionPageType,
    });
  };

  // 全屏
  fullScreenChange = () => {
    let content = document.getElementById('photovoltaicContainer');
    if (content) {
      let isFullscreenD = toggleFull(content);
      this.setState({
        isFullscreenD,
      });
    }
  };

  // 是否全屏
  setFullscreen = () => {
    this.photovoltaic?.current?.setFullScreen(isFullscreen());
  };

  isShowFullScreenIcon = Debounce(async (bool) => {
    this.photovoltaic?.current?.setShowFullScreenIcon(bool);
  }, 100);

  render() {
    const { optionPageType } = this.state;
    return (
      <div className={`${styles.viewpage}`} id="pv-viewpage">
        {optionPageType === OPERATE_ENUM.OPERATE_PHOTOVOLTAIC ? (
          <PV
            ref={this.photovoltaic}
            {...this.props}
            fullScreenChange={this.fullScreenChange.bind(this)}
            isShowFullScreenIcon={this.isShowFullScreenIcon.bind(this)}
          />
        ) : null}
      </div>
    );
  }
}
