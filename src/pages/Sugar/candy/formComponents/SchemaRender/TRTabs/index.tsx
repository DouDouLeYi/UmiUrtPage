import { useEffect, useState } from 'react';
import { Tabs } from 'antd';
import styles from './index.less';
import type { Iprops } from '../../helper';
import type { SizeType } from 'antd/es/config-provider/SizeContext';
import FormComponents from '../../index';
import BaseComponent from '../BaseComponent';

const { TabPane } = Tabs;

interface IColorProps extends Iprops {
  onChange?: Function;
  value?: string;
  size?: SizeType;
  initKey?: string;
  tabs: TabsProps[];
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

const TRTabs = (props: IColorProps) => {
  const [activeKey, setActiveKey] = useState('');
  const [tabs, setTabs] = useState<TabsProps[]>([]);

  useEffect(() => {
    setTabs(props.tabs);
    setActiveKey(props?.initKey ?? '');
  }, []);

  const onActiveChange = (key: string) => {
    setActiveKey(key);
  };
  return (
    <BaseComponent {...props}>
      <Tabs onChange={onActiveChange} activeKey={activeKey}>
        {tabs.map((n) => (
          <TabPane tab={n.tab} key={n.key}>
            <div className={styles.tabsWraps}>
              <FormComponents
                column={n?.formComponent?.columns ?? []}
                span={n?.formComponent?.span ?? 24}
                formData={n?.formComponent?.initialValue ?? {}}
                staticParams={n?.formComponent?.staticParams ?? {}}
                formContext={'edit'}
              />
            </div>
          </TabPane>
        ))}
      </Tabs>
    </BaseComponent>
  );
};

export default TRTabs;
