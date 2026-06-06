import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import { AppStackParamList } from "./typeNavigation";
import { HomeScreen } from "../screens/app/HomeScreen";
import { DetailScreen } from "../screens/app/DetailScreen";
import { CreateJobRoleScreen } from "../screens/app/CreateJobRoleScreen";
import CreateJobRoleAIScreen from "../screens/app/CreateJobRoleAIScreen";
import { AdminScreen } from "../screens/app/AdminScreen";
import { UserScreen } from "../screens/app/UserScreen";
import { CreateCandidateProfileScreen } from "../screens/app/CreateCandidateProfileScreen";
import { CreateCandidateScreen } from "../screens/app/CreateCandidateScreen";
import { CandidateDetailScreen } from "../screens/app/CandidateDetailScreen";

const Stack = createStackNavigator<AppStackParamList>();

type Props = {
  onLogout: () => void;
  navigationKey?: string;
};

const AppStack = ({ onLogout }: Props) => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: "#FFFFFF",
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: "#4F46E5",
        headerTitleStyle: {
          fontWeight: "700" as const,
          color: "#1A202C",
        },
      }}
    >
      <Stack.Screen name="Home" options={{ headerShown: false }}>
        {(props) => (
          <HomeScreen
            {...props}
            onLogout={onLogout}
          />
        )}
      </Stack.Screen>
      <Stack.Screen
        name="Admin"
        component={AdminScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CreateCandidate"
        component={CreateCandidateScreen}
        options={{ headerShown: false }}
      />


      <Stack.Screen
        name="User"
        component={UserScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="CandidateDetail"
        component={CandidateDetailScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="CreateCandidateProfile"
        component={CreateCandidateProfileScreen}
        options={{ headerShown: false }}
      />


      <Stack.Screen
        name="Detail"
        component={DetailScreen}
        options={({ route }) => ({
          title: "Detalle del Post",
          headerShown: true,
        })}
      />
      <Stack.Screen
        name="CreateJobRole"
        component={CreateJobRoleScreen}
        options={{
          headerShown: true, title: "Puesto", headerStyle: {
            height: 100,
          },
        }}
      />
      <Stack.Screen
        name="CreateJobRoleAI"
        component={CreateJobRoleAIScreen}
        options={{
          headerShown: true,
          title: "Crear con IA",
        }}
      />
    </Stack.Navigator>
  );
};

export default AppStack;
