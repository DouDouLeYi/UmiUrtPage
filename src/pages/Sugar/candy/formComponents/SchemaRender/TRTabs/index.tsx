import React, { useEffect, useState } from 'react';
import { Tabs, Col } from 'antd';
import styles from './index.less';
import type { Iprops } from '../../helper';
import type { SizeType } from 'antd/es/config-provider/SizeContext';
import { Assembly_FILIATION } from '@/pages/Sugar/candy/formComponents/helper';
const { TabPane } = Tabs;

interface ITabsProps extends Iprops {
  staticParams: {};
  onChange?: Function;
  value?: string;
  size?: SizeType;
  initKey?: string;
  tabs: TabsProps[];
  formRef: React.ReactNode;
  popupClassName: any;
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
  if (props.formContext === 'preview') return null;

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
        type="card"
        className={styles.popupClassName}
        size="small"
      >
        {tabs.map((n) => {
          return (
            <TabPane tab={n.tab} key={n.key} forceRender>
              <div className={styles.tabsWraps}>
                {n?.formComponent?.columns?.map((m) => {
                  return _onRenderSchema(m);
                })}
              </div>
            </TabPane>
          );
        })}
      </Tabs>
    </Col>
  );
};

export default TRTabs;
