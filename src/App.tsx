import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider, App as AntdApp } from 'antd';
import { AntdStaticGlobalHolder } from './utils/antdAppHelper';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { AppRoutes } from './routes';
import { antdTheme } from './theme/antdTheme';
import './theme/global.css';

export const App: React.FC = () => {
  return (
    <ConfigProvider theme={antdTheme}>
      <AntdApp>
        <AntdStaticGlobalHolder />
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </NotificationProvider>
        </AuthProvider>
      </AntdApp>
    </ConfigProvider>
  );
};

export default App;
