/* eslint-disable react/prop-types */
import React, { Component } from 'react';
import styles from './index.less';
import Matrix from '@/pages/EnergyScreenMonitoring/ViewPages/Matrix';
import { connect } from 'dva';
import { Debounce } from '#/utils/utils';
import { ENUM_OPERATE_CODE } from '@/pages/helper';
import { toggleFull } from '@/utils/useFullscreen';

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
  MatrixView = React.createRef();
  constructor(props) {
    super(props);
    this.state = {
      optionPageType: ENUM_OPERATE_CODE.OPERATE_MATRIX_VIEW,
      isFullscreen: false,
    };
  }

  componentDidMount() {
    this._onInit();

    FS_CHANGE.forEach(item => {
      window.addEventListener(item, () => this.setFullscreen());
    });
  }

  componentWillUnmount() {
    FS_CHANGE.forEach(item => {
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
    let content = document.getElementById('enery_screen');
    if (content) {
      const isFullscreen = toggleFull(content);
      this.setState({
        isFullscreen,
      });
    }
  };

  // 是否全屏
  setFullscreen = () => {
    this.MatrixView?.current?.setFullScreen(this.state.isFullscreen);
  };

  isShowFullScreenIcon = Debounce(async bool => {
    await this.setFullscreen();
    this.MatrixView?.current?.setShowFullScreenIcon(bool);
  }, 100);

  render() {
    const { optionPageType } = this.state;
    return (
      <div className={`${styles.viewpage}`} id="matrix-viewpage">
        {optionPageType === ENUM_OPERATE_CODE.OPERATE_MATRIX_VIEW ? (
          <Matrix
            ref={this.MatrixView}
            {...this.props}
            fullScreenChange={this.fullScreenChange.bind(this)}
            isShowFullScreenIcon={this.isShowFullScreenIcon.bind(this)}
          />
        ) : null}
      </div>
    );
  }
}
