import React, { Fragment } from 'react';
import { Select, Checkbox } from 'antd';
import { CaretDownOutlined } from '#/utils/antdIcons';
import styles from './index.less';
import { ImageRes } from '@/assets/img/control/index';

interface IProps {
  value: any;
  options: any[];
  style: object;
  selectName: string;
  selectKey: string;
}

function MulSelect(props: IProps) {
  const { onChange, value, options, selectName, selectKey } = props;
  let all = value;
  if (options.length && (value.length === options.length || value === 'all')) {
    all = selectName;
  }
  return (
    <Select
      mode="multiple"
      maxTagCount={2}
      dropdownClassName={styles.dropdown}
      suffixIcon={<CaretDownOutlined />}
      onChange={(v) => onChange(v)}
      dropdownRender={() => {
        return (
          <section data-dropdown-render={selectKey}>
            {(options.length && (
              <Fragment>
                <Checkbox
                  indeterminate={value.length !== 0 && value.length !== options.length}
                  onChange={() =>
                    onChange(
                      value.length !== options.length ? options.map((item) => item.value) : [],
                    )
                  }
                  checked={value.length === options.length}
                >
                  全选
                </Checkbox>
                <Checkbox.Group value={value} onChange={(val) => onChange(val)}>
                  {options.map((c) => {
                    return (
                      <Checkbox value={c.value} key={c.value}>
                        <div className={styles.label}>
                          {c.label}
                          {c.phone && (
                            <span className={styles.phone}>
                              <img src={ImageRes.icon_phone} />
                              {c.phone}
                            </span>
                          )}
                        </div>
                      </Checkbox>
                    );
                  })}
                </Checkbox.Group>
              </Fragment>
            )) ||
              ''}
          </section>
        );
      }}
      showArrow
      {...props}
      value={all}
      data-isALL={value.length === options.length}
    />
  );
}

export default MulSelect;
