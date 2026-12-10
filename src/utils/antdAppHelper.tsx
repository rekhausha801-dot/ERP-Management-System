import { message, Modal, notification } from 'antd';
import type { MessageInstance } from 'antd/es/message/interface';
import type { ModalStaticFunctions } from 'antd/es/modal/confirm';
import type { NotificationInstance } from 'antd/es/notification/interface';
import React from 'react';
import { App } from 'antd';

let messageApi: MessageInstance = message;
let modalApi: Omit<ModalStaticFunctions, 'warn'> = Modal;
let notificationApi: NotificationInstance = notification;

export const AntdStaticGlobalHolder: React.FC = () => {
  const staticFunction = App.useApp();
  messageApi = staticFunction.message;
  modalApi = staticFunction.modal;
  notificationApi = staticFunction.notification;
  return null;
};

export const appMessage = {
  success: (...args: Parameters<MessageInstance['success']>) => messageApi.success(...args),
  error: (...args: Parameters<MessageInstance['error']>) => messageApi.error(...args),
  info: (...args: Parameters<MessageInstance['info']>) => messageApi.info(...args),
  warning: (...args: Parameters<MessageInstance['warning']>) => messageApi.warning(...args),
  loading: (...args: Parameters<MessageInstance['loading']>) => messageApi.loading(...args),
};

export const appModal = {
  confirm: (...args: Parameters<ModalStaticFunctions['confirm']>) => modalApi.confirm(...args),
  info: (...args: Parameters<ModalStaticFunctions['info']>) => modalApi.info(...args),
  success: (...args: Parameters<ModalStaticFunctions['success']>) => modalApi.success(...args),
  error: (...args: Parameters<ModalStaticFunctions['error']>) => modalApi.error(...args),
  warning: (...args: Parameters<ModalStaticFunctions['warning']>) => modalApi.warning(...args),
};

export const appNotification = {
  success: (...args: Parameters<NotificationInstance['success']>) => notificationApi.success(...args),
  error: (...args: Parameters<NotificationInstance['error']>) => notificationApi.error(...args),
  info: (...args: Parameters<NotificationInstance['info']>) => notificationApi.info(...args),
  warning: (...args: Parameters<NotificationInstance['warning']>) => notificationApi.warning(...args),
};
