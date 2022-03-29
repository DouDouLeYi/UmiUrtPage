import React, { useRef } from 'react';
import _ from 'lodash';
import styles from './index.less';
import G6 from '@/utils/AntvG6.js';
import { useMount, useSize } from 'ahooks';

const StateSwitching = (_props = {}) => {
  let nodesList = _props?.nodesList || [],
    edgesList = _props?.edgesList || [],
    domEnum = _props?.domEnum || {};
  const mountNodeRef = useRef();
  const size = useSize(mountNodeRef);

  // 自定义节点
  const _customNode = () => {
    if (!Object.keys(domEnum)?.length) return;
    _.map(Object.keys(domEnum) || [], (_t) => {
      G6.registerNode(_t, {
        draw(cfg, group) {
          const _obj = (domEnum[_t] && domEnum[_t]()) || {};
          return group.addShape('dom', {
            // 自定义dom类型必须为 'dom' !!!!!! 否则不生效
            attrs: {
              x: -_obj?.width / 2 || 0,
              y: -_obj?.height / 2 || 0,
              r: 4, // 元素size，不为  'dom'  时使用
              fill: 'blue',
              ..._obj,
            },
          });
        },
      });
    });
  };

  const _addNode = () => {
    // lineDash 的差值，可以在后面提供 util 方法自动计算
    let dashArray = [
        [0, 1],
        [0, 2],
        [1, 2],
        [0, 1, 1, 2],
        [0, 2, 1, 2],
        [1, 2, 1, 2],
        [2, 2, 1, 2],
        [3, 2, 1, 2],
        [4, 2, 1, 2],
      ],
      lineDash = [4, 2, 1, 2],
      interval = 9;

    G6.registerEdge(
      'can-running',
      {
        setState: function setState(name, value, item) {
          let shape = item.get('keyShape');
          if (name === 'running') {
            if (value) {
              let length = shape.getTotalLength(); // 后续 G 增加 totalLength 的接口
              let totalArray = [];
              for (let i = 0; i < length; i += interval) {
                totalArray = totalArray.concat(lineDash);
              }
              let index = 0;
              shape.animate(
                {
                  onFrame: function onFrame() {
                    let cfg = {
                      lineDash: dashArray[index].concat(totalArray),
                    };
                    index = (index + 1) % interval;
                    return cfg;
                  },

                  repeat: true,
                },
                3000,
              );
            } else {
              shape.stopAnimate();
              shape.attr('lineDash', null);
            }
          }
        },
      },
      'cubic-horizontal',
    );
  };

  // 渲染canvas
  const _renderCanvas = () => {
    let graph = new G6.Graph({
      container: 'mountNode',
      width: size?.width || 570,
      height: size?.height || 175,
      defaultEdge: {
        ...(_props?.graphEdge || {}),
      },
      defaultNode: {
        // 配合锚点使用
        type: 'rect',
        anchorPoints: [
          [0, 0.5],
          [0.5, 0],
          [1, 0.5],
          [0.5, 1],
        ],

        //
      },
      renderer: 'svg', // 自定义dom必须为  'svg'  ！！！！！！！
    });
    graph.data({
      nodes: nodesList || [],
      edges: edgesList || [],
    });
    graph.render();
    graph.fitView();

    if (_props?.animationAuto) {
      let graphedges = graph.getEdges();
      graphedges.forEach(function (edge) {
        return graph.setItemState(edge, 'running', true);
      });
    } else {
      graph.on('node:mouseenter', function (ev) {
        let node = ev.item;
        let edges = node.getEdges();
        edges.forEach(function (edge) {
          return graph.setItemState(edge, 'running', true);
        });
      });

      graph.on('node:mouseleave', function (ev) {
        let node = ev.item;
        let edges = node.getEdges();
        edges.forEach(function (edge) {
          return graph.setItemState(edge, 'running', false);
        });
      });
    }
  };

  const _onInit = async () => {
    await _customNode();
    await _addNode();
    await _renderCanvas();
  };
  useMount(() => {
    _onInit();
  });

  return <div className={styles.stateSwitch} id="mountNode" ref={mountNodeRef} />;
};

export default StateSwitching;
