import React, { useEffect, useState } from 'react';
import { Tabs, Col, Row } from 'antd';
import styles from './index.less';
import type { Iprops } from '../../helper';
import type { SizeType } from 'antd/es/config-provider/SizeContext';
import { Assembly_FILIATION } from '@/pages/Sugar/candy/formComponents/helper';
import { FormOutlined } from '#/utils/antdIcons';
import LedgerDrawer from '@/pages/Sugar/candy/components/ledgerDrawer';
const { TabPane } = Tabs;
import emitter from '#/utils/events.js';
import message from '#/components/Message/index';

interface ITabsProps extends Iprops {
  isHavePermission: any;
  tabsType: string;
  conStyle: any;
  staticParams: {};
  onChange?: Function;
  value?: string;
  size?: SizeType;
  initKey?: string;
  tabs: TabsProps[];
  formRef: React.ReactNode;
  popupClassName: any;
  showExtra: any;
}
interface TabsProps {
  tab: string;
  key: string;
  value: any;
  formComponent: {
    columns?: any[];
    formContext: 'edit' | 'preview';
    span?: number;
    initialValue?: any;
    staticParams?: any;
  };
}

const TRTabs = (props: ITabsProps) => {
  const { id, otherAttribute = {}, span, type = '', formContext, form, staticParams = {} } = props;
  const [activeKey, setActiveKey] = useState('');
  const [tabs, setTabs] = useState<TabsProps[]>([]);
  // if (props.formContext === 'preview') return null;
  let __key__ = '';
  useEffect(() => {
    setTabs(props.tabs);
    setActiveKey(props?.initKey ?? '');
  }, []);

  const onActiveChange = (key: string) => {
    setActiveKey(key);
  };
  const _onRenderSchema = (n) => {
    const ItemComponent = Assembly_FILIATION[n.type];
    // 传入属性参数等
    if (ItemComponent) {
      return (
        <ItemComponent
          span={props.span}
          {...n}
          {...staticParams}
          formContext={formContext}
          // @ts-ignore
          otherData={props.formRef.current ? props.formRef.current[n.id] : {}}
          form={form}
        />
      );
    }
    return '';
  };
  const onButtonPress = async () => {
    if (props?.isHavePermission) return message.info('请联系管理员获取权限');
    __key__ = String(Date.now());
    const { otherParams } = props?.otherAttribute ?? {};
    const res: any = await LedgerDrawer.show({
      ...otherParams,
      isLedger: true,
      formContext: otherParams?.formContext ?? 'preview',
      __key__,
    });
    if (res.index === 0) return;
    emitter.emit('onRenewLedfer', __key__);
  };
  const _onExtraContent = () => {
    return (props?.showExtra ?? []).includes(activeKey) ? (
      <a
        className={props?.isHavePermission ? styles.no_Permission_button : styles.tab_button}
        onClick={() => onButtonPress()}
      >
        <FormOutlined />
        <div>编辑</div>
      </a>
    ) : null;
  };
  return (
    <Col
      key={id}
      className={styles.form_cell}
      span={
        otherAttribute.reviseSpan
          ? span ?? 24
          : formContext === 'preview' || ['table', 'tabs'].includes(type)
          ? 24
          : span ?? 12
      }
      style={{
        paddingRight: '10px',
        paddingLeft: '10px',
      }}
    >
      <Tabs
        onChange={onActiveChange}
        activeKey={activeKey}
        type={props?.tabsType ?? 'card'}
        className={props.conStyle ? '' : styles.popupClassName}
        size="small"
        tabBarExtraContent={_onExtraContent()}
      >
        {tabs.map((n) => {
          return (
            <TabPane tab={n.tab} key={n.key} forceRender>
              <div className={styles.tabsWraps}>
                <Row>
                  {n?.formComponent?.columns?.map((m) => {
                    return _onRenderSchema(m);
                  })}
                </Row>
              </div>
            </TabPane>
          );
        })}
      </Tabs>
    </Col>
  );
};

export default TRTabs;
