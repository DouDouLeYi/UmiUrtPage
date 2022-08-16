import React, { useState } from 'react';
import { Modal, ConfigProvider } from 'antd';
import styles from './style.less';
import defaultCloseIcon from '@/assets/img/control/close.png';
import { Provider } from 'react-redux';
import { MARKER_LABEL_ICON } from '@/pages/Centralized/AirForce/helper';
import { EVENT_ENUM } from '@/pages/Centralized/helper';
import { URL_REQUEST_ENUM } from '@/pages/helper';
import _ from 'lodash';
import { getDvaApp } from 'umi';
import TRNotification from '#/utils/notification';
import zhCN from 'antd/es/locale/zh_CN';
export const ModalThemeContext = React.createContext(null);

const ModalHoc = function (WarpComComponent) {
  return function HOCComponent(props) {
    const [isModalVisible, setModalVisible] = useState(true);
    /*eslint-disable*/
    const {
      title = '',
      closeIcon,
      onPress = () => {},
      fanSlide = {},
      backgroundC = 'rgba(50, 50, 50, 0.9)',
      backdropFilterC = 'blur(10px)',
      crumbsColor = '',
    } = props;
    const [crumbsArr, setCrumbs] = useState(props.crumbsArr || []); //面包屑渲染，数据格式{name, id, data}存储
    const [crumbsItem, setCrumbsObj] = useState({}); //给子组件传递的面包屑
    const [titleData, setTitleData] = useState({}); //给子组件传递标题信息

    const handleCancel = () => {
      setModalVisible(false);
      onPress();
    };

    const crumbsRender = () => {
      //面包屑渲染
      if (crumbsArr?.length)
        return crumbsArr.map((item, index) => (
          <span
            key={index}
            onClick={() => changeCrumbs(item)}
            style={{ color: index === crumbsArr.length - 1 ? crumbsColor : null }}
          >
            /{item?.name || ''}
          </span>
        ));
      return '';
    };

    const changeCrumbs = (val) => {
      //点击切换面包屑
      const _index = _.findIndex(crumbsArr, (item) => item.id === val.id);
      setCrumbsObj({ ...val });
      crumbsArr.splice(_index + 1, crumbsArr.length);
      setCrumbs([...crumbsArr]);
    };

    const titleClick = () => {
      if (props.stationType !== URL_REQUEST_ENUM.PV_CONTROL) return;
      setTitleData({ ...props });
      crumbsArr.splice(0, crumbsArr.length);
      setCrumbs([...crumbsArr]);
    };
    return (
      <Modal
        wrapClassName={styles.modal_wrap}
        visible={isModalVisible}
        maskClosable={false}
        footer={null}
        closable={false}
        centered
        width={'100%'}
        maskStyle={{ background: backgroundC, backdropFilter: backdropFilterC }}
      >
        <div className={styles.modal_content}>
          <div className={styles.space} />
          {props?.isShowHeader !== 0 ? (
            <div className={styles.header}>
              <div className={styles.modal_title}>
                <div
                  onClick={titleClick}
                  className={`${
                    props.stationType !== URL_REQUEST_ENUM.PV_CONTROL ? styles.nod : styles.poi
                  }`}
                >
                  {title}
                </div>
                <p>{crumbsRender()}</p>
                {Number(fanSlide?.limitRun) ? (
                  <img
                    className={`${styles.modal_title_icon}`}
                    src={MARKER_LABEL_ICON[EVENT_ENUM.ENUM_XDYX].colouURL}
                  />
                ) : null}
              </div>
              <img
                className={styles.modal_close}
                src={closeIcon || defaultCloseIcon}
                onClick={handleCancel}
              />
            </div>
          ) : null}
          <div className={styles.modal_component}>
            {/* changeCrumb：回填面包屑 */}
            {/* crumbsItem：删除面包屑 */}
            {/* titleData：标题数据 */}
            {/* crumbsArr：面包屑数组 */}
            <WarpComComponent
              {...props}
              changeCrumbs={(arr) => {
                setCrumbs(arr);
              }}
              crumbsItem={crumbsItem}
              titleData={titleData}
              crumbsArr={crumbsArr}
              handleCancel={handleCancel}
            />
          </div>
          <div className={styles.space} />
        </div>
      </Modal>
    );
  };
};

class dModal {
  __key__ = '';
  show = (params = {}, childComponent) => {
    return new Promise(async (resolve) => {
      if (this.__key__.length > 0) this.dismiss();
      this.__key__ = String(Date.now());
      const Child = ModalHoc(childComponent);
      if (params && params.clear) {
        await TRNotification.clear();
      }
      const { title = '', type = '', ...rest } = params;
      TRNotification.add({
        key: this.__key__,
        dismiss: this.dismiss,
        content: (
          <ModalThemeContext.Provider value={{ ...rest }}>
            <Provider store={getDvaApp()._store}>
              <ConfigProvider locale={zhCN}>
                <Child
                  {...params}
                  onPress={(result) => {
                    TRNotification.remove(this.__key__);
                    this.__key__ = '';
                    resolve(result);
                  }}
                />
              </ConfigProvider>
            </Provider>
          </ModalThemeContext.Provider>
        ),
      });
    });
  };

  dismiss = (clear) => {
    if (clear) {
      TRNotification.clear();
    } else {
      TRNotification.remove(this.__key__);
    }
    this.__key__ = '';
  };
}

const hocModal = new dModal();
export default hocModal;
