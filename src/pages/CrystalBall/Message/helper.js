const svg =
  'path://M9.06071 12.4244C6.72263 12.4244 4.70338 10.6121 4.70338 8.29644C4.70338 5.98073 6.61635 4.16844 9.06071 4.16844C11.5051 4.16844 13.418 5.98073 13.418 8.29644C13.418 10.6121 11.5051 12.4244 9.06071 12.4244ZM9.06071 13.2299C9.48582 13.2299 9.80465 13.532 9.80465 13.9347V15.747C9.80465 16.049 9.48582 16.3511 9.06071 16.3511C8.6356 16.3511 8.31678 16.049 8.31678 15.747V13.9347C8.31678 13.532 8.6356 13.2299 9.06071 13.2299ZM4.38455 11.8203C4.70338 11.5183 5.12848 11.5183 5.44731 11.8203C5.76614 12.1224 5.76614 12.5251 5.44731 12.8272L4.06572 14.0354C3.74689 14.3374 3.32178 14.2367 3.00295 14.0354C2.7904 13.7333 2.7904 13.3306 3.00295 13.1292L4.38455 11.8203ZM3.85316 8.39712C3.85316 8.79985 3.53433 9.1019 3.10923 9.1019H1.19625C0.877423 9.00122 0.558594 8.69917 0.558594 8.39712C0.558594 7.99439 0.877423 7.69234 1.30253 7.69234H3.21551C3.53433 7.69234 3.85316 7.99439 3.85316 8.39712ZM4.27827 4.87322L3.00295 3.56434C2.68412 3.26229 2.68412 2.85956 3.00295 2.65819C3.32178 2.35614 3.74689 2.35614 3.95944 2.65819L5.34103 3.96707C5.65986 4.26912 5.65986 4.67185 5.34103 4.9739C5.02221 5.17527 4.5971 5.17527 4.27827 4.87322ZM8.95443 3.36297C8.52933 3.36297 8.2105 3.06092 8.2105 2.65819V0.845901C8.31677 0.543852 8.6356 0.241802 9.06071 0.241802C9.48582 0.241802 9.80465 0.543851 9.80465 0.946583V2.75888C9.69837 3.06092 9.37954 3.36297 8.95443 3.36297ZM13.6306 4.87322C13.3118 5.17527 12.8867 5.17527 12.6741 4.87322C12.3553 4.57117 12.3553 4.16844 12.6741 3.96707L14.0557 2.65819C14.3745 2.35614 14.7996 2.45683 15.0122 2.65819C15.2247 2.96024 15.2247 3.36297 15.0122 3.56434L13.6306 4.87322ZM16.8189 9.00122H14.9059C14.4808 9.00122 14.162 8.69917 14.162 8.29644C14.162 7.89371 14.4808 7.59166 14.9059 7.59166H16.8189C17.244 7.59166 17.5628 7.89371 17.5628 8.29644C17.5628 8.69917 17.244 9.00122 16.8189 9.00122ZM13.2055 11.619C13.418 11.619 13.5243 11.7197 13.7369 11.8203L15.1185 13.1292C15.4373 13.4313 15.331 13.834 15.1185 14.0354C14.7996 14.2367 14.3745 14.2367 14.162 14.0354L12.7804 12.7265C12.4616 12.4244 12.4616 12.0217 12.7804 11.8203C12.8867 11.619 12.9929 11.619 13.2055 11.619Z';
const LOCUS_ARRAY = [
  -10,
  -8.2,
  -6.4,
  -4.2,
  -2.2,
  0,
  2,
  4,
  6,
  7.5,
  9,
  9.8,
  10.3,
  9.8,
  9,
  7.5,
  6,
  4,
  2,
  0,
  -2.2,
  -4.2,
  -6.4,
  -8.2,
  -10,
];

export const onGOption = function (fist = '5:10', sececd = '18:10', sunloc = '12:53') {
  let legendData = []; // 底部可点击名字列表
  let series = []; // 图表显示数据的集合
  let serie = { name: 'weather', type: 'line', symbolSize: 0 };
  serie.lineStyle = { width: 1 };
  serie.data = LOCUS_ARRAY;
  series.push(serie);
  serie.smooth = true;
  serie.color = '#FAAD14';
  serie.markLine = {
    symbol: 'none',
    silent: true,
    label: { formatter: '' },
    lineStyle: { color: '#D1D9E9' },
    data: [{ xAxis: 5 }, { xAxis: 5 }, { xAxis: 19 }, { xAxis: 19 }],
  };
  let markArray = sunloc.split(':');
  if (markArray.length > 0) {
    let fistNum = Number(fist.split(':')[0]);
    let sececdNum = Number(sececd.split(':')[0]);
    let index = Number(markArray[0]);
    if (index < fistNum) {
      index = (fistNum / 5) * index;
    } else if (index > sececdNum) {
      index = (index - sececdNum) / 3 + 20;
    } else {
      index = ((index - fistNum) * (sececdNum - fistNum)) / 14 + 6;
    }
    index = parseInt(index);
    serie.markPoint = {
      data: [
        { symbol: svg, symbolSize: 18, xAxis: index, yAxis: LOCUS_ARRAY[index] },
        {
          symbolSize: 34,
          itemStyle: { color: 'transparent' },
          label: { color: '#888E95' },
          value: sunloc,
          xAxis: index,
          yAxis: LOCUS_ARRAY[index],
        },
      ],
    };
  }

  let options = {
    grid: { left: 0, top: 20, right: 10, height: '62%', containLabel: true },
    toolbox: { show: false },
    legend: {
      type: 'scroll',
      data: legendData,
      top: '82%',
      padding: [0, 35, 0, 35],
      itemHeight: 12,
      itemWidth: 18,
      tooltip: {
        show: false,
      },
    },
    xAxis: {
      type: 'category',
      axisLine: { lineStyle: { width: 1, color: '#D1D9E9' } },
      axisTick: { show: false },
      axisLabel: { interval: 0 },
      data: [
        '',
        '',
        '',
        '',
        '',
        { value: fist, textStyle: { color: '#888E95' } },
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        { value: sececd, textStyle: { color: '#888E95' } },
        '',
        '',
        '',
        '',
        '',
      ],
    },
    yAxis: {
      type: 'value',
      show: false,
    },
    series: series,
  };
  return options;
};
