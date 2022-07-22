import React from 'react';
import { useSize } from 'ahooks';
import { useResize } from '#/utils/trHooks';
import styles from './index.less';

export default function SvgText({ text, tAnchor = 'start' }) {
  const svgRef = React.useRef(null);
  const size = useSize(svgRef);
  const [__, setForce] = React.useState(0);
  useResize(() => {
    setForce((e) => e + 1);
  });
  let fontSize = (size?.width ?? 50) * 0.1;
  if (fontSize < 6) {
    fontSize = 6;
  } else if (fontSize > 20) {
    fontSize = 20;
  }
  return (
    <div ref={svgRef} className={styles.svg_box}>
      <svg>
        <text
          fill={'#fff'}
          textAnchor={tAnchor}
          x={tAnchor === 'start' ? '0%' : '50%'}
          y="50%"
          dominantBaseline="central"
          fontSize={fontSize}
        >
          {text}
        </text>
      </svg>
    </div>
  );
}
