import * as echarts from 'echarts/lib/echarts';
export const getOption = (finish, allNum, planText) => {
  const meterOption = {
    angleAxis: {
      show: false,
      max: 140, //-45度到225度，二者偏移值是270度除360度
      type: 'value',
      startAngle: -141, //极坐标初始角度
      // startAngle: 360, //极坐标初始角度
      splitLine: {
        show: false,
      },
      // inverse: true,
    },
    barMaxWidth: 8, //圆环宽度
    radiusAxis: {
      show: false,
      type: 'category',
    },
    //圆环位置和大小
    polar: {
      center: ['50%', '55%'],
      radius: '185%',
    },
    series: [
      {
        type: 'bar',
        data: [
          {
            //上层圆环，显示数据
            value: finish ? finish : 100, //设置值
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
        // roundCap:
        barGap: '-100%', //柱间距离,上下两层圆环重合
        coordinateSystem: 'polar',
        roundCap: true, //顶端圆角从 v4.5.0 开始支持
        z: 3, //圆环层级，同zindex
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
        z: 2,
      },
      //仪表盘
      {
        type: 'gauge',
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
              padding: [10, 0, 0, 0],
            },
          },
        },
        detail: {
          formatter: function () {
            return ' ';
          },
          color: '#fff',
          fontSize: 50,
          offsetCenter: [0, '110%'],
          backgroundColor: '#222629',
          borderRadius: 0,
          padding: [0, 100],
        },
        data: [
          {
            name: allNum + '\n' + '{a|' + `${planText}-进行中}`,
          },
        ],
      },
      {
        //内圆
        type: 'pie',
        radius: '80%',
        startAngle: -120, //起始角度，同极坐标
        animation: false,
        center: ['50%', '55%'],
        z: 1,
        itemStyle: {
          normal: {
            color:
              finish > 50 || finish == 0
                ? new echarts.graphic.RadialGradient(0, 0.5, 1, [
                    { offset: 0, color: 'rgba(48, 212, 133, 0.5)' },
                    { offset: 0.5, color: 'rgba(48, 212, 133, 0.3)' },
                    { offset: 0.8, color: 'rgba(48, 212, 133, 0.1)' },
                    { offset: 0.9, color: 'rgba(48, 212, 133, 0.05)' },
                    { offset: 1, color: 'rgba(48, 212, 133, 0)' },
                  ])
                : new echarts.graphic.RadialGradient(0, 0.5, 1, [
                    { offset: 0, color: 'rgba(250, 117, 43, 0.5)' },
                    { offset: 0.5, color: 'rgba(250, 117, 43, 0.3)' },
                    { offset: 0.8, color: 'rgba(250, 117, 43, 0.2)' },
                    { offset: 0.9, color: 'rgba(250, 117, 43, 0.1)' },
                    { offset: 1, color: 'rgba(250, 117, 43, 0)' },
                  ]),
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

//工作进度超期枚举
export const FINISH_STATUS = {
  not: { text: '未超期', style: 'notTime' },
  already: { text: '已超期', style: 'already' },
};

//计划枚举
export const PLAN_ENUM = {
  PLAN: 'plan',
  UNPLANNED: 'unplanned',
};

export const PLAN_TEXT = {
  [PLAN_ENUM.PLAN]: '计划',
  [PLAN_ENUM.UNPLANNED]: '非计划',
};
