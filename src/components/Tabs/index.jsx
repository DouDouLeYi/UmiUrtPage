import React, { Component } from 'react';
import { Tabs } from 'antd';
import styles from './index.less';
import PropTypes from 'prop-types';
import { WIDGET_ENUM } from '@/pages/Centralized/components/Widget/helper';

export default class TabHandel extends Component {
  changeFn = () => {};
  render() {
    const { TabPane } = Tabs;
    const {
      brr = [],
      type = '',
      globalProps = {},
      isWork,
      isUnit = false,
      data = [],
      isWidth = true,
      isPadBottom = false,
      isLoading = false,
      errorMsg = '',
      onChange,
      partStatus = '',
      minWidth,
    } = this.props;
    return (
      <div className={styles.mainAll}>
        <Tabs
          defaultActiveKey={type}
          type="card"
          onChange={onChange}
          tabBarStyle={{
            width: isWidth ? '100%' : '60%',
            minWidth: minWidth || '500px',
            paddingBottom: isPadBottom ? '20px' : '0px',
          }}
        >
          {brr.length &&
            brr.map((val) => {
              const ItemComponent = val?.Comp;
              return (
                <TabPane
                  tab={val.name}
                  key={val.key}
                  style={{
                    width: isWidth || val.key == WIDGET_ENUM.WIDGET_WORK_TAIL ? '100%' : '60%',
                    minWidth: '500px',
                  }}
                >
                  {ItemComponent && (
                    <ItemComponent
                      data={data}
                      errorMsg={errorMsg}
                      isLoading={isLoading}
                      isUnit={isUnit}
                      isWork={isWork}
                      partStatus={partStatus}
                      globalProps={globalProps}
                    />
                  )}
                </TabPane>
              );
            })}
        </Tabs>
      </div>
    );
  }
}
TabHandel.propTypes = {
  type: PropTypes.string,
  data: PropTypes.any,
  brr: PropTypes.array,
  isLoading: PropTypes.bool,
  errorMsg: PropTypes.any,
  onChange: PropTypes.func,
  isUnit: PropTypes.bool,
  isWidth: PropTypes.bool,
  isPadBottom: PropTypes.bool,
  partStatus: PropTypes.string,
  globalProps: PropTypes.object,
  isWork: PropTypes.bool,
  minWidth: PropTypes.string,
};
