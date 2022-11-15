import React from 'react';
import styles from './index.less';
import icon_main from '@/assets/loadimg/icon-main.png';
import { useSetState } from 'ahooks';
import { IMG_LIST } from './helper';
import _ from 'lodash';
interface ILayerToolProps {
  changeLayer: (layer: string, whetherExpand: boolean) => void;
  menuCode: string;
}

const LayerTool: React.FunctionComponent<ILayerToolProps> = (props) => {
  const { changeLayer, menuCode } = props;
  const [state, setState] = useSetState({
    checkKey: '',
    whetherExpand: false,
  });
  const _changeExpand = () => {
    setState({
      whetherExpand: !state.whetherExpand,
      checkKey: _.first(IMG_LIST(menuCode))?.imgKey,
    });
    changeLayer && changeLayer(state.checkKey, !state.whetherExpand);
  };

  const _handleChangeCheckKey = (key: string) => {
    setState({ checkKey: key });
    changeLayer && changeLayer(key, state.whetherExpand);
  };

  return (
    <section className={styles.layerTool}>
      <div className={styles.mainTool}>
        <div className={styles.innerMain} />
      </div>
      <div className={styles.mainToolCopy} onClick={_changeExpand}>
        <img src={icon_main} />
      </div>
      <div
        className={styles.miniTool_outer}
        style={{ display: state.whetherExpand ? '' : 'none' }}
        data-layer={menuCode}
      >
        <div className={styles.line} />
        <div className={styles.miniTool_inner}>
          {IMG_LIST(menuCode).map((item) => {
            const checkFlag = state.checkKey === item.imgKey;
            return (
              <div
                className={styles.imgBg}
                key={item.imgKey}
                data-img-key={item.imgKey}
                style={{ background: checkFlag ? '#18A0FB' : '' }}
                onClick={() => {
                  _handleChangeCheckKey(item.imgKey);
                }}
              >
                <img src={checkFlag ? item.checkedImgSrc : item.imgSrc} style={item.style || {}} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default LayerTool;
