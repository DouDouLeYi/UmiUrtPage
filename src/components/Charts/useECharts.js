import { useEffect } from 'react';
import * as echarts from 'echarts';
import emitter from '#/utils/events';

function useECharts(chartRef, config, onLegendChange) {
  let chartInstance = null;

  useEffect(() => {
    renderChart();
  }, [JSON.stringify(config)]);

  useEffect(() => {
    window.addEventListener('resize', _onHandleResize);
    emitter.addListener('onChangeMnue', _onHandleResize);
    return () => {
      chartInstance && chartInstance.dispose();
      window.removeEventListener('resize', _onHandleResize);
      emitter.removeListener('onChangeMnue', _onHandleResize);
    };
  }, []);

  function renderChart() {
    chartInstance = echarts.getInstanceByDom(chartRef?.current) || echarts.init(chartRef?.current);
    chartInstance?.setOption(config, true);
    // config?.defaultShow && chartInstance?.dispatchAction({
    //   type: 'showTip',
    //   seriesIndex: 0,  // 显示第几个series
    //   dataIndex: 1 // 显示第几个数据
    // });
    chartInstance.resize();
    chartInstance.on('legendselectchanged', (obj) => {
      const selected = obj.selected;
      if (selected != undefined) {
        onLegendChange(obj);
      }
    });
  }

  function _onHandleResize() {
    setTimeout(() => {
      chartInstance?.resize();
    }, 500);
  }

  return;
}

export default useECharts;
