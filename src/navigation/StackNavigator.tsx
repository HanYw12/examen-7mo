import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";

import AuthStack from "./AuthStack";
import AppStack from "./AppStack";
import { getAccessToken, removeAccessToken } from "../storage/authStorage";
import { isTokenExpired } from "../utils/jwtDecode";

export default function StackNavigator() {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const token = await getAccessToken();
      if (token && !isTokenExpired(token)) {
        setIsAuthenticated(true);
      } else {
        await removeAccessToken();
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.log("Error verificando sesión", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? (
        <AppStack
          navigationKey="app"
          onLogout={() => setIsAuthenticated(false)}
        />
      ) : (
        <AuthStack
          onLogin={() => setIsAuthenticated(true)}
        />
      )}
    </NavigationContainer>
  );
}