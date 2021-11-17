import React from 'react';
import { Button } from 'antd';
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
      // let res = await aaa(this.ContentFromRef?.current?.state?.data||{});
      this.props?.getContentInfo && this.props?.getContentInfo();
    }
    this.props?.handleCancel();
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
