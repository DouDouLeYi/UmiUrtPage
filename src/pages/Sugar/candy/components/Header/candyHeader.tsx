import { useEffect, useState } from 'react';
import styles from './index.less';
import { getCanvas } from '@/pages/Sugar/candy/utils';
import type { UserConfig } from '@/pages/Sugar/config';
import { operation, operationType, dataURLtoFile } from './helper';
import type { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { fileTempData } from '@/pages/Sugar/helper';
import classnames from 'classnames';
import emitter from '#/utils/events';
import message from '#/components/Message';

interface IHeaderProps {
  HeaderHeight: string | number;
  config: UserConfig;
  operationType?: OPERATION_TYPE;
}

export default function CandyHeader(props: IHeaderProps) {
  const { config, HeaderHeight } = props;
  const [isHasPen, setIsHasPen] = useState<boolean>(false);

  useEffect(() => {
    const topology = getCanvas();
    topology?.on('hasPens', hasPens);
    return () => {
      topology?.off('hasPens', hasPens);
    };
  }, [config.topology]);

  const hasPens = () => {
    const topology = getCanvas();
    setIsHasPen(topology?.hasView() || false);
  };

  // 保存
  const handleSave = async () => {
    if (fileTempData === undefined) return message.info('请选择需要添加的文件夹');
    if (!isHasPen) return message.info('内容不能为空');
    emitter.emit('TRMemberSave');
  };

  return (
    <div className={styles.header} style={{ height: HeaderHeight }}>
      <div className={styles.header_candy_left}>
        <a
          style={{ color: '#000000' }}
          className={classnames(
            styles.header_candy_left_text,
            isHasPen ? styles.header_candy_left_active : '',
          )}
          onClick={handleSave}
        >
          保存
        </a>
      </div>
      <div className={styles.header_right}>
        <div
          className={styles.header_right_preview}
          onClick={() => operation(operationType.center)}
        >
          居中
        </div>
      </div>
    </div>
  );
}
