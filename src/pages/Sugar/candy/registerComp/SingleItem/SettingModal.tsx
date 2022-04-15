import React, { useState, useEffect, useRef } from 'react';
import TRNotification from '#/utils/notification';
import { Modal, Form, Select, Row, Col, InputNumber, Button } from 'antd';
import _ from 'lodash';
import { EditOutlined } from '#/utils/antdIcons';
import DynamicListComp from './DynamicListComp';
import { CONFIG_TABLE_COLUMN } from './helper';
import type { Pen } from '@topology/core';
import ColorConfig from './ColorConfig';
import styles from './index.less';

const layout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

const { Option } = Select;

function SettingModal(props) {
  const { x, y, name } = props;
  const [visible, setVisible] = useState(true);
  const [dataSource, setDataSource] = useState([]);

  const hideStyle = name === 'listitem' ? { display: 'none' } : { display: '' };

  const [form] = Form.useForm();
  const tableRef = useRef<any>();

  useEffect(() => {
    setDataSource(props.dataSource);
  }, [props.dataSource]);

  const handleOk = async () => {
    const callBackData = await tableRef?.current?._handleSet();
    if (callBackData && callBackData.status === 'error') {
      return;
    }
    const values = await form.validateFields();
    if (values) {
      const { dataList } = callBackData;
      const finalList: any = [];
      if (name === 'singleitem') {
        // 分组
        const groupList = _.chunk(dataList, values.colNum);
        const colList: any = [];
        for (let index = 0; index < values?.colNum; index++) {
          colList.push([]);
        }
        groupList.forEach((itemlist) => {
          itemlist.forEach((item, index) => {
            colList[index].push(item);
          });
        });

        // 几列数据作处理
        colList.forEach((el, colNum) => {
          // 列
          // 计算点位 X， Y
          // X = x + 宽* 1 + 列间距* 1
          const X = x + colNum * (values.width + values.colSpacing);
          el.forEach((s, rowNum) => {
            const Y = y + rowNum * (values.height + values.rowSpacing);
            finalList.push({
              data: {
                ...values, // 组件属性
                ...s,
              },
              name,
              id: s.pointId,
              width: values.width,
              height: values.height,
              x: X,
              y: Y,
              disableAnchor: true,
              disableInput: true,
              lineWidth: 0,
            });
          });
        });
      } else if (name === 'listitem') {
        dataList.forEach((t, index) => {
          const Y = y + index * (values.height + values.rowSpacing);
          finalList.push({
            data: {
              ...values, // 组件属性
              ...t,
            },
            name,
            id: t.pointId,
            width: values.width,
            height: values.height,
            disableAnchor: true,
            disableInput: true,
            lineWidth: 0,
            x,
            y: Y,
          });
        });
      }
      props.onPress(finalList);
      setVisible(false);
    }
  };
  const handleCancel = () => {
    setVisible(false);
    props.onPress(null);
  };
  // 属性、属性值 属性ID

  return (
    <Modal
      title={'配置项'}
      visible={visible}
      onOk={handleOk}
      onCancel={handleCancel}
      width={670}
      centered
      zIndex={50}
    >
      <Form {...layout} form={form} name="control-hooks">
        <p className={styles.ptitle}>整体外观</p>
        <Row>
          <Col span={12} style={hideStyle}>
            <Form.Item
              name="colNum"
              label="一行几列"
              initialValue={2}
              rules={[{ required: true, message: '字段必须' }]}
            >
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12} style={hideStyle}>
            <Form.Item
              name="colSpacing"
              label="列间距"
              initialValue={10}
              rules={[{ required: true, message: '列间距必须' }]}
            >
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="rowSpacing"
              label="行间距"
              initialValue={10}
              rules={[{ required: true, message: '行间距必须' }]}
            >
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>
        <p className={styles.ptitle}>组件外观</p>
        <Row>
          <Col span={12}>
            <Form.Item
              name="width"
              label="长"
              rules={[{ required: true, message: '组件长度必须' }]}
            >
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="height"
              label="宽"
              rules={[{ required: true, message: '组件宽度必须' }]}
            >
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>
        <div style={hideStyle}>
          <p className={styles.ptitle}>颜色参数</p>
          <ColorConfig />
        </div>
      </Form>
      <DynamicListComp
        tableColumn={CONFIG_TABLE_COLUMN}
        originCount={3}
        ref={tableRef}
        // checkObj={{
        //   checkKey: 'pointId',
        //   checkMes: '保存数据点位ID重复，请检验数据',
        // }}
      />
    </Modal>
  );
}

class OpenModalClass {
  show = (params, key: string) => {
    return new Promise((resolve) => {
      if (!key) {
        return;
      }
      TRNotification.add({
        key: key,
        content: (
          <SettingModal
            {...params}
            onPress={(data: Pen[]) => {
              // this.dismiss(key);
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

const drawer = new OpenModalClass();
export default drawer;
