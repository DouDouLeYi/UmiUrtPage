import React from 'react';
import { ThemeContext } from '@/pages/CentralizedControl/helper';
import { ModalThemeContext } from '@/components/ModalHoc';

export function TRContextBase(Com, props = {}) {
  return (
    <ThemeContext.Consumer>
      {(themeContextValue) => {
        return (
          <ModalThemeContext.Consumer>
            {(modalThemeContextValue) => {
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
