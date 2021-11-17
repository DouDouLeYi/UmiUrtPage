import * as echarts from 'echarts/lib/echarts';
export const getOption = (value, number) => {
  const meterOption = {
    angleAxis: {
      show: false,
      max: (100 * 360) / 270, //-45度到225度，二者偏移值是270度除360度
      type: 'value',
      startAngle: 225, //极坐标初始角度
      splitLine: {
        show: false,
      },
    },
    barMaxWidth: 8, //圆环宽度
    radiusAxis: {
      show: false,
      type: 'category',
    },
    //圆环位置和大小
    polar: {
      center: ['50%', '50%'],
      radius: '130',
    },
    series: [
      {
        type: 'bar',
        data: [
          {
            //上层圆环，显示数据
            value, //设置值
            itemStyle: {
              color: {
                //图形渐变颜色方法，四个数字分别代表，右，下，左，上，offset表示0%到100%
                type: 'linear',
                colorStops: [
                  {
                    offset: 0,
                    color: '#30D485',
                  },
                ],
              },
            },
          },
        ],
        barGap: '-100%', //柱间距离,上下两层圆环重合
        coordinateSystem: 'polar',
        roundCap: true, //顶端圆角从 v4.5.0 开始支持
        z: 2, //圆环层级，同zindex
      },
      {
        //下层圆环，显示最大值
        type: 'bar',
        data: [
          {
            value: 100,
            itemStyle: {
              color: '#FA752B',
            },
          },
        ],
        barGap: '-100%',
        coordinateSystem: 'polar',
        roundCap: true,
        z: 1,
      },
      //仪表盘
      {
        name: 'AQI',
        type: 'gauge',
        startAngle: 225, //起始角度，同极坐标
        endAngle: -45, //终止角度，同极坐标
        axisLine: {
          show: false,
        },
        splitLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        axisLabel: {
          show: false,
        },
        splitLabel: {
          show: false,
        },
        pointer: {
          show: false,
        },
        title: {
          offsetCenter: [0, 0],
          color: '#FFFFFF',
          fontSize: 24,
          fontWeight: 600,
          rich: {
            a: {
              fontWeight: 'normal',
              fontSize: 12,
              color: '#FFF',
              padding: [0, 0, 10, 0],
            },
          },
        },
        detail: '',
        data: [
          {
            name: number + '\n' + '{a|' + '计划-进行中' + '}',
          },
        ],
      },
      {
        //内圆
        type: 'pie',
        radius: '62%',
        center: ['50%', '50%'],
        z: 1,
        itemStyle: {
          normal: {
            color: new echarts.graphic.RadialGradient(
              0,
              0.5,
              1,
              [
                {
                  offset: 0,
                  color: 'rgba(48, 212, 133, 0.3)',
                },
                {
                  offset: 0.5,
                  color: 'rgba(48, 212, 133, 0.2)',
                },
                {
                  offset: 0.8,
                  color: 'rgba(48, 212, 133, 0.1)',
                },
                {
                  offset: 0.9,
                  color: 'rgba(48, 212, 133, 0.05)',
                },
                {
                  offset: 1,
                  color: 'rgba(48, 212, 133, 0)',
                },
              ],
              false,
            ),
            label: {
              show: false,
            },
            labelLine: {
              show: false,
            },
          },
        },
        hoverAnimation: false,
        label: {
          show: false,
        },
        tooltip: {
          show: false,
        },
        data: [100],
      },
    ],
  };
  return meterOption;
};
