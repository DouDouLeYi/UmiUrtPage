// @ts-ignore
import { TRDate, TRCalendar } from '@/components';
import { FileTextOutlined } from '#/utils/antdIcons.js';
import styles from './index.less';
import { connect } from 'umi';

interface IProps {
  handleSet: (value: any) => void;
  buttonPermissions: string[];
}
const OuterTitle = (props: IProps) => {
  const { handleSet, buttonPermissions } = props;
  const show =
    buttonPermissions &&
    buttonPermissions.filter((item) => item.menuCode === 'DataMaintain').length > 0;
  return (
    <div className={styles.outerTitle}>
      <div className={styles.outerTitle_header}>
        <label>
          <TRCalendar fontSize={18} formatStr="yyyy年MM月DD日" />
          <TRDate fontSize={18} data-date />
        </label>
        <div
          className={styles.outerTitle_header_right}
          id="_btn_screen_gtzz_"
          onClick={() => handleSet && handleSet({ type: 'showSetting' })}
          style={{ display: show ? '' : 'none' }}
        >
          <FileTextOutlined />
          <label>数据维护</label>
        </div>
      </div>
    </div>
  );
};

export default connect(({ global }) => ({
  buttonPermissions: global?.configure?.buttonPermissions || [],
}))(OuterTitle);
