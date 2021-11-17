import React from 'react';
import BaseComponent from '../BaseComponent';
import styles from './index.less';
import BoderList from '@/components/List/BoderList';
import { FAN_STATUS_ENUM } from '@/pages/Centralized/helper';

export const OPESTATUS_OBJ = {
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_RUN]: { color: '#30D485', title: '运行正常' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_PLAN_SHUT_DOWN]: { color: '#FF9F0A', title: '计划停机' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN]: { color: '#FD4F43', title: '非计划停机' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_STANDBY]: { color: '#18A0FB', title: '待机' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_COMLOSS]: { color: '#9DA0A6', title: '通讯终端' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_LIMIT_SHUTDOWN]: { color: '#BF5AF2', title: '限电停机' },
};

export default class nowData extends BaseComponent {
  _onContentRender() {
    const { refSource, data = [], handelTabView } = this.props;
    return (
      <div className={styles.containerNext}>
        <div>
          {data && (
            <BoderList
              fanSlide={this.props.fanSlide || {}}
              arr={data}
              listHeight={20}
              showBorder={false}
              leftSize={14}
              rightSize={18}
            />
          )}
        </div>
        {refSource == 'boostReal' ? (
          <div className={styles.choose} onClick={handelTabView}>
            <span>切换一次接线图</span>
          </div>
        ) : null}
      </div>
    );
  }
}
