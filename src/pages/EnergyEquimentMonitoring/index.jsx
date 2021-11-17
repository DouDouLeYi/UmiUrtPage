import React from 'react';
import styles from './index.less';
import controlMainBasePage from '@/base/controlMainBasePage';
import StateSwitching from '@/components/stateSwitching';

const graphEdge = {
  style: {
    stroke: '#30D485',
  },
};
class EquipmentMonitoring extends controlMainBasePage {
  constructor(props) {
    super(props);
    this.state = {
      nodesList: [],
      edgesList: [],
      domEnum: {},
    };
  }

  componentWillUnmount() {}

  componentDidMount() {
    this.setNodesList();
  }

  // 自定义节点
  bottomCustomNode = () => {
    return {
      width: 12,
      height: 38,
      html: `<img style="width: 100%; height: 100%;" src="${require('@/assets/img/control/group2.png')}" />`,
    };
  };
  centerCustomNode = () => {
    return {
      width: 28,
      height: 17,
      html: `<img style="width: 100%; height: 100%;" src="${require('@/assets/img/control/group1.png')}" />`,
    };
  };

  setNodesList = () => {
    let nodesList = [],
      edgesList = [];
    let centerNode = {
      // 中心点
      id: 'center',
      y: 0,
      x: 200,
      shape: 'centerCustomNode',
      size: 20,
    };
    nodesList.push(centerNode);
    for (let i = 0; i < 5; i++) {
      let _id = 'bottom' + i;
      nodesList.push({
        id: _id,
        x: i * 100,
        y: 60,
        shape: 'bottomCustomNode', // 自定义节点名称
      });
      if (_id !== 'bottom2') {
        edgesList.push({
          source: 'center',
          target: _id,
          // 配合锚点使用
          sourceAnchor: 3,
          targetAnchor: 1,
          //
          shape: 'can-running',
        });
      }
    }
    this.setState({
      edgesList,
      nodesList,
      domEnum: {
        bottomCustomNode: this.bottomCustomNode.bind(this),
        centerCustomNode: this.centerCustomNode.bind(this),
      },
    });
  };

  render() {
    const { edgesList, nodesList, domEnum } = this.state;
    return (
      <div className={`${styles.equipment}`}>
        {edgesList?.length ? (
          <StateSwitching
            edgesList={edgesList}
            nodesList={nodesList}
            domEnum={domEnum}
            graphEdge={graphEdge}
            animationAuto={true}
          />
        ) : null}
      </div>
    );
  }
}

export default EquipmentMonitoring;
