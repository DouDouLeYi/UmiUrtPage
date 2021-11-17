import React from 'react';
import BaseComponent from '../BaseComponent';
import styles from './index.less';
import AMaps from '@/pages/Centralized/AirForce/AMaps';
import OverView from '@/pages/Centralized/AirForce/components/OverView';
import MessageList from '@/components/List/MessageList';

export default class nowData extends BaseComponent {
  constructor(props) {
    super(props);
    this.OverViewRef = React.createRef();
  }

  sendLnglat = (lnglat, bool) => {
    AMaps._sendLnglat(lnglat);
    if (bool) {
      return;
    }
    this.OverViewRef?.current?.ovSetBounds(
      this.props?.mapObj?.AMap && this.props?.mapObj?.AMap?.getBounds(),
    );
  };

  setAMapBounds = async (obj = {}) => {
    // await this.OverViewRef?.current?._onInitMap();
    await this.OverViewRef?.current?.setAMapBounds(obj);
  };

  _onContentRender(isMap) {
    let { data = [], AMapData } = this.props;
    return (
      <div className={styles.containerNext}>
        <div className={styles.propMes}>
          {isMap ? (
            <div className={styles.overViewBox}>
              <OverView
                data={AMapData.data}
                ref={this.OverViewRef}
                sendLnglat={(lnglat, bool) => this.sendLnglat(lnglat, bool)}
              />{' '}
            </div>
          ) : (
            data && (
              <MessageList
                data={data}
                textRight
                leftWidth={70}
                rightWidth={30}
                titleSize={17}
                listHeight={33.3}
                showPointer={false}
              />
            )
          )}
        </div>
      </div>
    );
  }
}
