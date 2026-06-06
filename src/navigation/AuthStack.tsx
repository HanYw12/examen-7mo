import { createStackNavigator } from "@react-navigation/stack";
import React from "react";
import { AdminScreen } from "../screens/app/AdminScreen";
import { DetailScreen } from "../screens/app/DetailScreen";
import { LoginScreen } from "../screens/auth/LoginScreen";
import { RegisterScreen } from "../screens/auth/RegisterScreen";
import { AuthStackParamList } from "./typeNavigation";
import CreateJobRoleAIScreen from "../screens/app/CreateJobRoleAIScreen";
import { HomeScreen } from "../screens/app/HomeScreen";

type Props = {
  onLogin: () => void;
};
const Stack = createStackNavigator<AuthStackParamList>();

const AuthStack = ({ onLogin }: Props) => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login">
        {(props) => <LoginScreen {...props} onLogin={onLogin} />}
      </Stack.Screen>
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
};

export default AuthStack;