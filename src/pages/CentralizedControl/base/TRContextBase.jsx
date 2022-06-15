import React from 'react';
import { ThemeContext } from '@/pages/CentralizedControl/helper';
import { ModalThemeContext } from '@/components/ModalHoc';
import List from '@/pages/CentralizedControl/components/List';

export function TRContextBase(Com, props = {}) {
  return (
    <ThemeContext.Consumer>
      {(themeContextValue) => {
        return (
          <ModalThemeContext.Consumer>
            {(modalThemeContextValue) => {
              if (props?.apiParams?.modularCode === 'secondPageOperationIndex') {
                let dataList = Object.values(modalThemeContextValue?.selectDeptObj ?? {});
                if (dataList[0]?.projectType === '风电') {
                  return (
                    <List
                      {...(themeContextValue || {})}
                      {...(modalThemeContextValue || {})}
                      {...props}
                      menuCode={'StationMonitor'}
                    />
                  );
                }
              }
              return (
                <Com
                  {...(themeContextValue || {})}
                  {...(modalThemeContextValue || {})}
                  {...props}
                />
              );
            }}
          </ModalThemeContext.Consumer>
        );
      }}
    </ThemeContext.Consumer>
  );
}
