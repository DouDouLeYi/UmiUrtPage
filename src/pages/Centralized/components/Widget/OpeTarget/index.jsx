import React from 'react';
import BaseComponent from '../BaseComponent';
import BoderList from '@/components/List/BoderList';
import styles from './index.less';

export default class nowData extends BaseComponent {
  _onContentRender() {
    const { data = [] } = this.props;
    return (
      <div className={styles.containerNext}>
        <div className={styles.mainBottom}>
          {data && (
            <BoderList
              arr={data}
              listHeight={20}
              showBorder={false}
              leftSize={14}
              unitSize={12}
              rightSize={18}
            />
          )}
        </div>
      </div>
    );
  }
}
