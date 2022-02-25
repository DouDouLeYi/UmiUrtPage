import React from 'react';
import BaseComponent from '../BaseComponent';
import BoderList from '@/components/List/BoderList';
import styles from './index.less';

export default class nowData extends BaseComponent {
  _onContentRender() {
    let renderData = [];
    const { data = [], isGetData } = this.props;
    if (isGetData && isGetData === '风电') {
      renderData = data?.filter((_d) => ['access_capacity', 'WF1']?.includes(_d?.code));
    } else {
      renderData = data?.filter((_d) => !['access_capacity']?.includes(_d?.code));
    }

    return (
      <div className={styles.containerNext}>
        <div className={styles.mainBottom}>
          {renderData?.length ? (
            <BoderList
              arr={renderData}
              listHeight={20}
              showBorder={false}
              leftSize={14}
              unitSize={12}
              rightSize={18}
            />
          ) : null}
        </div>
      </div>
    );
  }
}
