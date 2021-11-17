import React, { useEffect, memo } from 'react';
import { useReactive } from 'ahooks';
import PropTypes from 'prop-types';
import MessageList from '@/components/List/MessageList';
import _ from 'lodash';
import styles from './style.less';

function PropertyMessage({ data: { modelInfo = [], assetInfo = {} } }) {
  const state = useReactive({
    modelInfo,
    assetInfo,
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
    <div className={styles.propertyMessage}>
      <MessageList
        data={state.dataList}
        showPointer={false}
        textRight
        leftWidth={60}
        rightWidth={40}
        titleSize={17}
        listHeight={33.3}
      />
    </div>
  );
}

const isUpdate = () => {
  return true;
};

PropertyMessage.propTypes = {
  data: PropTypes.object,
};

export default memo(PropertyMessage, isUpdate);
