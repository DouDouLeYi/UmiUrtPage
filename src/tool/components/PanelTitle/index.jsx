import React from 'react';
import { Row, Col } from 'antd';
import styles from './index.less';
import PropTypes from 'prop-types';

const PanelTitle = ({ style, title, children }) => {
  return (
    <div className={styles.header_title} style={style}>
      <Row justify="space-between">
        <Col>{title}</Col>
        <Col>{children && children}</Col>
      </Row>
    </div>
  );
};
PanelTitle.propTypes = {
  title: PropTypes.string,
  style: PropTypes.object,
  children: PropTypes.node,
};

export default PanelTitle;
