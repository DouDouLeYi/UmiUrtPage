import React, { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification';
import { Input, Drawer, Popconfirm } from 'antd';
import styles from './index.less';
import { getIcon } from '@/services/sugar';
import { AlertResult } from '#/utils/contacts';

interface IIconCompClassProps {}
interface IIconComp {
  onPress: Function;
}

function IconComp(props: IIconComp) {
  const [visible, setVisible] = useState(true);
  const iconList = getIcon();

  const handleIcon = (item) => {
    setVisible(false);
    props.onPress({
      index: AlertResult.SUCCESS,
      data: item,
    });
  };
  const onClose = () => {
    setVisible(false);
    props.onPress({
      index: AlertResult.CANCEL,
    });
  };
  return (
    <Drawer
      title="选择字体图标"
      width={400}
      placement="right"
      className={styles.iconComp}
      onClose={onClose}
      visible={visible}
    >
      <div className={styles.iconCompBox}>
        {iconList.map((item, index) => {
          return (
            <div key={index} className={styles.iconItem} onClick={() => handleIcon(item)}>
              <i className={item.class} title={item.name} />
            </div>
          );
        })}
      </div>
    </Drawer>
  );
}

class IconCompClass {
  show = (params: IIconCompClassProps, key: string) => {
    return new Promise((resolve) => {
      if (!key) {
        return;
      }
      TRNotification.add({
        key: key,
        content: (
          <IconComp
            {...params}
            onPress={(data: {}) => {
              this.dismiss(key);
              resolve(data);
            }}
          />
        ),
        duration: null,
      });
    });
  };

  dismiss = (key: string) => {
    TRNotification.remove(key);
  };
}

const drawer = new IconCompClass();
export default drawer;
