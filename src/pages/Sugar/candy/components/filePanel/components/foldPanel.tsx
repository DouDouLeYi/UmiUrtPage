import React, { useEffect, useState } from 'react';
import styles from './index.less';
import { Row, Col, Input, InputNumber, Select } from 'antd';
import { RightOutlined, DownOutlined } from '@ant-design/icons';
import { dashArr } from '../helper';
import ColorPicker from '@/pages/Sugar/candy/components/filePanel/components/colorpicker';
import IconDraw from './icon';
import { AlertResult } from '#/utils/contacts';
import { config } from '@/pages/Sugar/helper';

const { Option } = Select;
const { TextArea } = Input;
interface IFoldPanelData {
  joinCalc: boolean;
  noWrap: boolean;
  span?: number;
  title?: string;
  type?: string;
  option?: { label: string; value: string | number }[];
  row?: number;
  id: string;
  defaultValue?: string | number;
}
interface IFoldPanel {
  data: IFoldPanelData[];
  tips?: string;
  title?: string;
  updateValue: Function;
  updatePenRect: Function;
  initData: object;
}

export default function FoldPanel(props: IFoldPanel) {
  const [open, setOpen] = useState(true);
  const [pen, setPen] = useState<any>({});
  useEffect(() => {
    if (props.initData) {
      const deepPen = { ...props.initData };
      Object.keys(deepPen).forEach((key) => {
        if (['width', 'height', 'x', 'y'].includes(key)) {
          deepPen[key] = deepPen[key] / config.currentScale;
        }
      });
      setPen(deepPen);
    }
  }, [props]);
  const onClickIcon = async () => {
    const str = String(new Date());
    const res: any = await IconDraw.show({}, str);
    if (res?.index === AlertResult.SUCCESS) {
      const obj = {
        iconFamily: res.data.iconFamily,
        icon: String.fromCharCode(+res.data.unicode),
        iconClass: res.data.class,
      };
      props.updateValue(obj);
      setPen({ ...pen, ...obj });
    }
  };
  return (
    <div className={styles.foldPanel}>
      <div className={styles.foldPanel_header}>
        <span className={styles.foldPanel_header_title}>{props.title}</span>
        <span onClick={() => setOpen(!open)}>
          {open ? (
            <DownOutlined className={styles.foldPanel_header_icon} />
          ) : (
            <RightOutlined className={styles.foldPanel_header_icon} />
          )}
        </span>
      </div>
      <Row style={{ display: open ? '' : 'none' }}>
        {props.data.map((item, index) => {
          // @ts-ignore
          const curData = pen[item.id];
          return (
            <Col
              key={index}
              span={item.span}
              className={`${styles.foldPanel_item} ${item.noWrap ? styles.foldPanel_noWrap : ''}`}
            >
              <div className={styles.foldPanel_item_title}>{item.title}</div>
              {item.type === 'iconFont' ? (
                <div className={styles.iconFont} onClick={() => onClickIcon()}>
                  {pen?.iconClass ? <i className={pen?.iconClass} /> : <div>选择</div>}
                </div>
              ) : null}
              {item.type === 'input' ? (
                <Input
                  value={curData}
                  onChange={(e) => {
                    setPen({
                      ...pen,
                      [item.id]: e.target.value,
                    });
                  }}
                  onPressEnter={(e) => {
                    // @ts-ignore
                    props.updateValue({ [item.id]: e.target?.value || '' });
                  }}
                  onBlur={(e) => {
                    props.updateValue({ [item.id]: e.target.value });
                  }}
                />
              ) : null}
              {item.type === 'inputNumber' ? (
                <InputNumber
                  value={curData}
                  onChange={(e) => {
                    const value = e;
                    setPen({
                      ...pen,
                      [item.id]: value,
                    });
                    props.updateValue({
                      [item.id]: item?.joinCalc ? value * config.currentScale : value,
                    });
                  }}
                />
              ) : null}
              {item.type === 'setPenRect' ? (
                <InputNumber
                  value={curData}
                  onChange={(e) => {
                    const value = e;
                    setPen({
                      ...pen,
                      [item.id]: value,
                    });
                    props.updatePenRect({
                      [item.id]: item?.joinCalc ? value * config.currentScale : value,
                    });
                  }}
                />
              ) : null}
              {item.type === 'colorInput' ? (
                <ColorPicker
                  color={curData || '#000000'}
                  onChange={(c: string) => {
                    if (c && c !== curData) {
                      props.updateValue({ [item.id]: c });
                    }
                  }}
                  inputWidth={'100%'}
                />
              ) : null}
              {item.type === 'select' ? (
                <Select
                  onChange={(selectValue) => {
                    setPen({
                      ...pen,
                      [item.id]: selectValue,
                    });
                    props.updateValue({ [item.id]: selectValue });
                  }}
                  value={curData || item.defaultValue}
                  style={{ width: '100%' }}
                >
                  {item.option?.map((n) => {
                    return (
                      <Option value={n.value} key={n.value}>
                        {n.label}
                      </Option>
                    );
                  })}
                </Select>
              ) : null}
              {item.type === 'textArea' ? (
                <TextArea
                  onChange={(e) => {
                    setPen({
                      ...pen,
                      [item.id]: e.target.value,
                    });
                  }}
                  onBlur={(e) => {
                    props.updateValue({ [item.id]: e.target.value });
                  }}
                  rows={item.row || 2}
                  value={curData}
                />
              ) : null}
              {item.type === 'dash' ? (
                <Select
                  onChange={(selectValue) => {
                    const currentDash = dashArr.filter((y) => y.dash === selectValue)[0];
                    setPen({
                      ...pen,
                      ...currentDash,
                    });
                    props.updateValue(currentDash);
                  }}
                  value={curData}
                  style={{ width: '100%' }}
                >
                  {dashArr.map((n, index: number) => {
                    return (
                      <Option value={n.dash} key={index}>
                        <div data-v-458b24ee="" key={index}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            version="1.1"
                            style={{ height: 20 }}
                          >
                            <g fill="none" stroke="black" strokeWidth={'1'}>
                              <path strokeDasharray={n.lineDash.join(' ')} d="M0 9 l85 0" />
                            </g>
                          </svg>
                        </div>
                      </Option>
                    );
                  })}
                </Select>
              ) : null}
            </Col>
          );
        })}
        {props.tips ? <div className={styles.foldPanel_tips}>{props.tips}</div> : null}
      </Row>
    </div>
  );
}
