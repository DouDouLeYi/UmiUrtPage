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
              const obj = {
                ...(themeContextValue || {}),
                ...(modalThemeContextValue || {}),
                ...props,
              };
              return <Com {...obj} />;
            }}
          </ModalThemeContext.Consumer>
        );
      }}
    </ThemeContext.Consumer>
  );
}
