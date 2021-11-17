import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import styles from './index.less';
import * as echarts from 'echarts';
import { isTRDate } from '#/utils/attribute';
import { ImageRes } from '@/assets/img/control/index';
import moment from 'moment';

let myChart = null;

const TIME_FORMAT = 'YYYY/MM/DD HH:mm';

export const getOption = (data, showTick, rightData, left, bottom, right = 15) => {
  let lastData =
    data &&
    data.map(val => {
      return {
        name: val.name,
        type: 'line',
        showSymbol: false,
        data: val.list.map(bal => {
          let nameStr = isTRDate(Number(bal.title))
            ? moment(Number(bal.title)).format(TIME_FORMAT)
            : bal.title;
          return { name: nameStr, value: [nameStr, bal.value] };
        }),
        color: val.color,
        yAxisIndex: val.yAxisIndex,
        // areaStyle: {
        //   color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
        //     offset: 0,
        //     color: val.color
        //   }, {
        //     offset: 0.7,
        //     color: val.color + '60'
        //   }, {
        //     offset: 1,
        //     color: val.color + '00'
        //   }])
        // },
        lineStyle: {
          width: 1,
        },
        symbolSize: 2,
        itemStyle: {
          emphasis: {
            // 鼠标经过时：
            padding: 1,
            borderWidth: 2.5,
          },
        },
        connectNulls: true,
        smooth: true,
      };
    });
  let formatVal = 'YYYY/M/D HH:mm:ss';
  return {
    // 设置划过展示的涂层
    grid: {
      containLabel: true,
      left: left,
      right: right,
      top: '25',
      bottom: bottom,
    },
    // legend: {
    //   orient: 'horizontal',
    //   itemWidth: 3,
    //   itemHeight: 14,
    //   left: 0,
    //   top: -5,
    //   icon: 'bar',
    //   formatter:(name=>{
    //     let result=rightData.find(val=>val.name===name)?.value
    //     return `{a|${name}`+`\n`+`${result}}`
    //   }) ,
    //   textStyle: {
    //     color:'white',
    //     rich: {
    //       a: {
    //         color: '#ddd', fontSize: 12, width:80, height: 11, padding: [0, 0, 0, 1]
    //       },
    //     }
    //   },
    // },
    tooltip: {
      // 当trigger为’item’时只会显示该点的数据 为’axis’时显示该列下所有坐标轴所对应的数据
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.1)',
      confine: true,
      axisPointer: {
        type: 'line',
        lineStyle: {
          type: 'solid',
          color: '#2AA6FF',
          width: 2,
        },
      },
      borderWidth: 0,
      padding: 0,
      formatter: function(params) {
        let nameStr = params[0]?.axisValue;
        if (nameStr && isTRDate(Number(nameStr))) {
          nameStr = moment(Number(nameStr)).format(TIME_FORMAT);
        }
        let str = `<div style="padding-left:5px;padding-right:5px;padding-top:5px;padding-bottom:5px;backdrop-filter:blur(10px);font-size:12px;border-radius:5px;background-color: #383B3E">
            <div style="color:#ffffff"><img src=${ImageRes.time_block} style="margin-right:4px;width:14px;height:auto;" />${nameStr}</div>`;
        params.forEach(val => {
          str += `<div><span style="width:8px;height:8px;background-color:${val.color};border-radius:50%;margin-top:5px;margin-left:2px;display:inline-block;"></span>
          <span style="margin-left:5px;color:#ffffff">${val.seriesName} ${val.value[1]}</span></div>`;
        });
        str += `</div>`;
        return str;
      },
    },
    splitLine: {
      show: true,
      interval: 'auto',
    },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      min: moment()
        .startOf('day')
        .format(formatVal),
      max: moment()
        .add(1, 'days')
        .startOf('day')
        .format(formatVal),
      splitNumber: 3,
      splitLine: {
        show: true,
        lineStyle: {
          // 使用深浅的间隔色
          color: ['#3B414D'],
        },
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        showMaxLabel: true,
        formatter(val) {
          return moment().isSame(moment(val), 'd') ? moment(val).format('HH:mm') : '24:00';
        },
      },
      axisLine: {
        show: false,
        lineStyle: {
          color: '#9DA0A6',
          width: 1,
        },
      },
    },
    dataZoom: [
      {
        type: 'inside',
        start: 0,
        end: 100,
        minSpan: 10,
        throttle: 300,
        filterMode: 'empty',
      },
    ],
    yAxis: [
      {
        type: 'value',
        boundaryGap: false,
        name: 'MW',
        nameTextStyle: {
          fontSize: '12',
          color: '#9DA0A6',
        },
        nameLocation: 'end',
        position: 'left',
        // 去掉 y 轴坐标轴
        splitLine: {
          show: showTick,
          lineStyle: {
            // 使用深浅的间隔色
            color: ['#3B414D'],
          },
        },
        // 去掉 y轴数字
        axisLine: {
          lineStyle: {
            color: '#3B414D',
          },
        },
        axisLabel: {
          show: showTick,
          textStyle: {
            color: '#9DA0A6',
          },
        },
      },
      {
        type: 'value',
        boundaryGap: false,
        name: 'm/s',
        nameTextStyle: {
          fontSize: '12',
          color: '#9DA0A6',
        },
        position: 'right',
        // 去掉 y 轴坐标轴
        splitLine: {
          show: false,
        },
        // 去掉 y轴数字
        axisLine: {
          show: true,
          lineStyle: {
            color: '#3B414D',
          },
        },
        axisLabel: {
          show: showTick,
          textStyle: {
            color: '#9DA0A6',
          },
        },
      },
    ],
    series: lastData,
  };
};

export function LoadLine({
  rightData = [],
  data = [],
  showTick,
  left = 1,
  idStr = 'controlCharts',
  isOut = true,
  bottom = 10,
}) {
  const ref = useRef();
  const [selectResult, setSelectResult] = useState([]);
  const setEcharts = arr => {
    // myChart =!myChart&& echarts.init(document.getElementById(idStr));
    // if(myChart?._dom!=document.getElementById(idStr)){
    //   myChart=echarts.init(document.getElementById(idStr))
    // }
    // myChart=echarts.init(document.getElementById(idStr))

    let resultData = data.filter(val => !(arr ? arr : selectResult).includes(val.name));
    let option = myChart ? getOption([...resultData], showTick, rightData, left, bottom) : {};
    myChart && myChart.setOption(option, true);
  };

  const _onResize = () => {
    myChart && myChart.resize();
  };

  useEffect(() => {
    setEcharts();
  }, [data, rightData]);

  useEffect(() => {
    myChart = echarts.init(document.getElementById(idStr));
    setEcharts();
    window.addEventListener('resize', _onResize, false);
    return () => {
      document.getElementById(idStr).removeAttribute('_echarts_instance_');
      myChart && myChart.dispose();
      window.removeEventListener('resize', _onResize, false);
    };
  }, []);

  const legendClick = val => {
    let arr = [...selectResult];
    if (arr.includes(val.name)) {
      arr = arr.filter(bal => bal != val.name);
    } else {
      arr.push(val.name);
    }
    setSelectResult([...arr]);
    setEcharts(arr);
  };
  return (
    <div className={styles.containerNext} style={{ background: 'transparent' }}>
      <div className={styles.header}>
        {rightData.map((val, index) => {
          return (
            <div
              key={`${index}`}
              className={selectResult.includes(val.name) ? styles.greyColor : null}
              onClick={() => legendClick(val)}
            >
              <div className={styles.headerTop}>
                <span style={{ backgroundColor: val.color }} /> {val.name}
              </div>{' '}
              <div className={styles.headerBottom}>{val.value}</div>
            </div>
          );
        })}
      </div>
      <div ref={ref} id={idStr} style={{ flex: 1, height: isOut ? '100%' : '250px' }} />
    </div>
  );
}

LoadLine.propTypes = {
  rightData: PropTypes.array,
  data: PropTypes.array,
  showTick: PropTypes.bool,
  left: PropTypes.PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  isOut: PropTypes.bool,
  bottom: PropTypes.string,
  idStr: PropTypes.string,
};
