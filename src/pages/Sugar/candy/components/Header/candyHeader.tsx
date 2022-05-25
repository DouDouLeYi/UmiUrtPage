import { useEffect, useState } from 'react';
import styles from './index.less';
import { getCanvas } from '@/pages/Sugar/candy/utils';
import type { UserConfig } from '@/pages/Sugar/config';
import { operation, operationType, dataURLtoFile } from './helper';
import type { MEMBER_TYPE } from '@/pages/Sugar/helper';
import type { PAGE_TYPE } from '@/pages/Sugar/helper';
import { memberAddOrUpdate } from '@/services/sugar.js';
import { HttpCode } from '#/utils/contacts.js';
import { history } from 'umi';
import tMessage from '#/components/Message/index.jsx';
import alert from '@/pages/TransformerDistribution/components/Alert';
import type { Pen } from '@topology/core';
import { deepClone } from '@topology/core';
import _ from 'lodash';
import NewFolder from '../newFolder';
import classnames from 'classnames';

interface IHeaderProps {
  HeaderHeight: string | number;
  config: UserConfig;
  changePageState: Function;
  pageState?: PAGE_TYPE;
  handleLoading: Function;
  hanldeFolder?: Function;
  memberType?: MEMBER_TYPE;
}

export default function CandyHeader(props: IHeaderProps) {
  const { config, HeaderHeight } = props;
  const [isHasPen, setIsHasPen] = useState<boolean>(false);

  useEffect(() => {
    const topology = getCanvas();
    topology?.on('hasPens', hasPens);
  }, [config.topology]);
  useEffect(() => {
    return () => {
      const topology = getCanvas();
      topology?.off('hasPens', hasPens);
    };
  }, []);

  const hasPens = () => {
    const topology = getCanvas();
    setIsHasPen(topology?.hasView() || false);
  };

  // 保存
  const handleSave = async () => {
    const { handleLoading } = props;
    const pens: Pen[] = props?.config?.topology?.store?.data?.pens || [];
    const newPens = deepClone(pens).map((item) => {
      delete item.calculative;
      return item;
    });
    const folder = history.location.query;
    if (_.isEmpty(folder)) return tMessage.error('请选择需要添加的文件夹');
    if (_.isEmpty(pens)) return tMessage.error('接线图不能为空');
    const coutomRes: { index: number } | any = await NewFolder.show({
      ...folder,
      name: 'memberName',
    });
    if (coutomRes?.index === 0) return;
    const blob = props.config.topology?.toPng();
    const file = dataURLtoFile(blob, `${coutomRes.memberName}.png`);
    // 创建上传文件的FormData格式
    const formData = new window.FormData();
    formData.append('file', file);
    //@ts-ignore
    Object.keys(folder).forEach((key) => {
      //@ts-ignore
      formData.append(key, folder[key]);
    });
    formData.append('pens', JSON.stringify(newPens));
    formData.append('memberName', coutomRes.memberName);
    const request = await memberAddOrUpdate(formData);
    if (request?.statusCode === HttpCode.SUCCESS) {
      tMessage.success('保存成功');
      props?.hanldeFolder?.();
      history.push({
        pathname: history.location.pathname,
      });
    } else {
      tMessage.error(request.message || '保存失败');
    }
  };

  return (
    <div className={styles.header} style={{ height: HeaderHeight }}>
      <div className={styles.header_left}>
        <a
          style={{ color: '#000000' }}
          className={classnames(styles.header_left_text, isHasPen ? styles.header_left_active : '')}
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
