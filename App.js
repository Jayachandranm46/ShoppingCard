import React, { useEffect, useRef, useState } from "react";
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import { CartProvider } from "./src/store/CartContext";
import AppNavigator from "./src/navigation/AppNavigator";
import { createProductsTable } from "./src/database/sqliteService";
import { registerForPushNotificationsAsync } from "./src/notification/Notification";

SplashScreen.preventAutoHideAsync();
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,   
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);
  const notificationListener = useRef();
  const responseListener = useRef();
useEffect(() => {
  async function prepare() {
    try {
 
      await createProductsTable();

      const token = await registerForPushNotificationsAsync();
      console.log('Push notification token:', token);
      notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
        console.log('Notification received:', notification);
      });
      responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
        console.log('Notification response:', response);
      });
    } catch (e) {
      console.warn(e);
    } finally {
      setAppIsReady(true);
      await SplashScreen.hideAsync();
    }
  }
  prepare();

  return () => {
    if (notificationListener.current) {
      Notifications.removeNotificationSubscription(notificationListener.current);
    }
    if (responseListener.current) {
      Notifications.removeNotificationSubscription(responseListener.current);
    }
  };
}, []);

  if (!appIsReady) {
    return null;
  }

  return (
    <CartProvider>
      <AppNavigator />
    </CartProvider>
  );
}