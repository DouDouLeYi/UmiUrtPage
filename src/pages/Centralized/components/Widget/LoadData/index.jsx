import React from 'react';
import BaseComponent from '../BaseComponent';
import styles from './index.less';
import PropTypes from 'prop-types';
import { getOption } from '../helper';
import * as echarts from 'echarts';
let myChart = null;
export default class LoadData extends BaseComponent {
  __orginData__ = [];
  __headerData__ = [];
  state = {
    selectResult: [],
  };

  componentDidMount() {
    this._echartsInit();
    myChart = echarts.init(this.ref);
    this.setEcharts();
    window.addEventListener('resize', this._onResize, false);
  }
  componentWillUnmount() {
    myChart && myChart.dispose();
    window.removeEventListener('resize', this._onResize, false);
  }

  UNSAFE_componentWillReceiveProps() {
    this.setEcharts(undefined, true);
  }

  _echartsInit = () => {
    if (myChart) {
      myChart.clear();
    }
  };

  _onResize = () => {
    myChart && myChart.resize();
  };
  legendClick = (val) => {
    let arr = [...this.state.selectResult];
    if (arr.includes(val.name)) {
      arr = arr.filter((bal) => bal != val.name);
    } else {
      arr.push(val.name);
    }
    this.setState({
      selectResult: arr,
    });
    this.setEcharts(arr);
  };
  setEcharts = (arr, isReceive) => {
    const { data } = this.props;
    const result = data?.list || [];
    if (isReceive) {
      const filterList = result.map((n) => {
        const arr1 = n.list;
        return arr1[arr1.length - 1];
      });
      if (JSON.stringify(filterList) === JSON.stringify(this.__orginData__)) {
        return;
      }
      this.__orginData__ = [...filterList];
    }
    const { selectResult } = this.state;
    const rightData = data?.nowNodeList || [];
    let resultData = result.filter((val) => !(arr ? arr : selectResult).includes(val.name));
    let option = myChart ? getOption([...resultData], true, rightData, 20, 10, 30) : {};
    myChart && myChart.setOption(option, true);
  };
  _onContentRender() {
    const { data } = this.props;
    const { selectResult } = this.state;

    const rightData = data?.nowNodeList || [];
    return (
      <div className={styles.container}>
        {/* <LoadLine idStr='controlChartsx' left={20} showTick={true} data={data ? data.list : []} rightData={data?data.nowNodeList:[]} isOut={false}/> */}
        <div className={styles.containerNext} style={{ background: 'transparent' }}>
          <div className={styles.header}>
            {rightData.map((val, index) => {
              return (
                <div
                  key={`${index}`}
                  className={selectResult.includes(val.name) ? styles.greyColor : null}
                  onClick={() => this.legendClick(val)}
                >
                  <div className={styles.headerTop}>
                    <span style={{ backgroundColor: val?.color || '' }} /> {val?.name || ''}
                    <font>({val?.unit || ''})</font>
                  </div>{' '}
                  <div className={styles.headerBottom}>
                    {val?.value?.length == 0 ? '- -' : val.value}
                  </div>
                </div>
              );
            })}
          </div>
          <div ref={(v) => (this.ref = v)} style={{ flex: 1, height: '250px' }} />
        </div>
      </div>
    );
  }
}
LoadData.propTypes = {
  data: PropTypes.object,
};
