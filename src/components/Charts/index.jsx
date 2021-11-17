import React, { useRef } from 'react';
import PropTypes from 'prop-types';
import useECharts from './useECharts';

function Charts({ config = {}, height = 400, header, footer, onLegendChange = () => {} }) {
  const chartRef = useRef(null);
  useECharts(chartRef, config, onLegendChange);
  return (
    <div style={{ width: '100%', position: 'relative', height }}>
      {header}
      <div style={{ width: '100%', height }} ref={chartRef} />
      {footer}
    </div>
  );
}

Charts.propTypes = {
  config: PropTypes.object,
  height: PropTypes.any,
  header: PropTypes.node,
  footer: PropTypes.node,
  onLegendChange: PropTypes.func,
};

export default Charts;
