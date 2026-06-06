import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { removeAccessToken } from "../../storage/authStorage";
import { SafeAreaView } from "react-native-safe-area-context";
import CandidateService from "../../services/CandidateService";

type Props = {
  onLogout: () => void;
};

export function HomeScreen({ onLogout }: Props) {
  const navigation = useNavigation<any>();
  const handleLogout = () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Deseas cerrar sesión?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Salir",
          style: "destructive",
          onPress: async () => {
            await removeAccessToken();
            onLogout();
          },
        },
      ]
    );
  };

  const handleCandidatePress = async () => {
    try {
      const response = await CandidateService.getCandidateProfile();

      if (response?.message?.id) {
        navigation.navigate("CandidateDetail", {
          candidate: response.message,
        });
        return;
      }

      navigation.navigate("CreateCandidateProfile");
    } catch (error: any) {
      if (error?.response?.status === 404) {
        navigation.navigate("CreateCandidateProfile");
        return;
      }

      console.log(error);
      navigation.navigate("CreateCandidateProfile");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.welcomeText}>Sistema IA</Text>
            <Text style={styles.userText}>
              Gestión de reclutamiento
            </Text>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Feather name="log-out" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <Text style={styles.title}>¿Qué deseas hacer?</Text>
        <Text style={styles.subtitle}>
          Selecciona el módulo al que deseas acceder
        </Text>
        <TouchableOpacity
          style={styles.card}
          onPress={() => navigation.navigate("Admin")}
        >
          <Feather name="settings" size={30} color="#2563EB" />
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Administrador</Text>
            <Text style={styles.cardDescription}>
              Gestionar puestos, skills y postulaciones.
            </Text>
          </View>
          <Feather name="chevron-right" size={24} color="#6B7280" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={handleCandidatePress}
        >
          <Feather name="user" size={30} color="#16A34A" />
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Postulante</Text>
            <Text style={styles.cardDescription}>
              Ver puestos disponibles y aplicar.
            </Text>
          </View>
          <Feather name="chevron-right" size={24} color="#6B7280" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 40,
  },

  welcomeText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },

  userText: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },

  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    elevation: 5,
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111827",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 32,
  }, card: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 20,
  },
  logoutText: {
    marginLeft: 6,
    color: "#DC2626",
    fontWeight: "600",
  },
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },

  cardText: {
    flex: 1,
    marginLeft: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  cardDescription: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },
});