import React from 'react';
import styles from './index.less';
import { Empty } from 'antd';
import PropTypes from 'prop-types';
import { isDark as TDark } from '#/utils/utils';
import empty_icon from '@/assets/img_emtyp.png';
const Comp = function ({
  isBorder = true,
  icon = empty_icon,
  description = '您没有相关权限，请联系管理员',
  isLight = false,
}) {
  return (
    <div
      className={`${styles.emptybox} ${isBorder ? styles.border : null} ${TDark()} ${
        isLight ? styles.linght : null
      }`}
    >
      <Empty imageStyle={{ height: '150px' }} image={icon} description={description} />
    </div>
  );
};
Comp.propTypes = {
  isBorder: PropTypes.bool,
  icon: PropTypes.node,
  description: PropTypes.string,
  isDark: PropTypes.bool,
};
export default Comp;
