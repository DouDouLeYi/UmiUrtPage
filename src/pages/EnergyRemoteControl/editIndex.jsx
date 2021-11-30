import React from 'react';
import { Button, message } from 'antd';
import { HttpCode } from '#/utils/contacts';
import { submitControlData } from './services';
import styles from './index.less';
import ContentFrom from './ContentFrom/index';

class EditScreenMonitoring extends React.Component {
  ContentFromRef = React.createRef();
  constructor(props) {
    super(props);
    this.state = {};
  }

  componentWillUnmount() {}

  componentDidMount() {}

  btnClick = async (type = '') => {
    if (type === 'success') {
      const data = this.ContentFromRef?.current?.state?.data || {};
      const runParamBody = data?.runParamBody || {};
      const assetParamBody = data?.assetParamBody || {};
      const powerData = this.ContentFromRef?.current?.state?.powerData || {};

      let params = {
        activePower: runParamBody?.commonChoice?.activePower || '',
        reactivePower: runParamBody?.commonChoice?.reactivePower || '',
        chargeDischarge: runParamBody?.commonChoice?.chargeDischarge || '',
        airConditioningTemp: assetParamBody?.airConditioningTemp || 0,
        heatingTem: assetParamBody?.heatingTem || 0,
        powerOnStatus: powerData?.code || assetParamBody?.powerOnStatus || 0,
        assetNum: assetParamBody?.assetNum || '',
        ...(runParamBody?.peakCuttingValleyFilling || {}),
        enable: this.ContentFromRef?.current?.state?.enable || '',
      };
      let res = await submitControlData(params);
      if (res?.statusCode === HttpCode.SUCCESS) {
        message.success('控制指令已下发！刷新页面可查看设备指令接收情况。');
        this.props?.handleCancel();
      } else {
        message.error(res.message || '控制指令未成功下发！');
      }
    } else {
      this.props?.handleCancel();
    }
  };

  render() {
    return (
      <div className={styles.edit_wrap}>
        <ContentFrom
          dataObj={this.props.dataObj}
          assetName={this.props.assetName}
          type={'edit'}
          ref={this.ContentFromRef}
        />
        <div className={styles.edit_wrap_footer}>
          <Button
            type="primary"
            className={`${styles.rsb_button} ${styles.rsb_cancelbutton}`}
            onClick={() => this.btnClick('cancel')}
            disabled={false}
            ghost={true}
          >
            取消
          </Button>
          <Button
            type="primary"
            className={`${styles.rsb_button}`}
            onClick={() => this.btnClick('success')}
            disabled={false}
          >
            确认下发
          </Button>
        </div>
      </div>
    );
  }
}

export default EditScreenMonitoring;
