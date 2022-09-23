import React, { useEffect, memo } from 'react';
import { useReactive } from 'ahooks';
import _ from 'lodash';
import MessageList from '@/components/List/MessageList';
import styles from './style.less';

function ItemInformation({ data: { modelInfo = [], assetInfo = {} } }) {
  const state = useReactive({
    dataList: [],
  });

  useEffect(() => {
    const _arr = _.reduce(
      modelInfo,
      (arr, { name, key }) => {
        arr.push({
          name,
          val: assetInfo[key],
        });
        return arr;
      },
      [],
    );
    state.dataList = _arr;
  }, []);

  return (
    <div className={styles.ItemInformation_wrap}>
      <MessageList
        data={state.dataList}
        showPointer={false}
        textRight
        leftWidth={60}
        rightWidth={40}
        titleSize={17}
        listHeight={33.3}
        showDecimals={true}
      />
    </div>
  );
}

ItemInformation.propTypes = {};

export default memo(ItemInformation, () => true);
