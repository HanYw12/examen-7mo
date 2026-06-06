import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Alert,
    ScrollView,
    Platform,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { JobRoleService } from "../../services/jobRole.service";
import { StackScreenProps } from "@react-navigation/stack";
import { AppStackParamList } from "../../navigation/typeNavigation";
import { SafeAreaView } from "react-native-safe-area-context";


type Props = StackScreenProps<AppStackParamList, "CreateJobRoleAI">;

export default function CreateJobRoleAIScreen() {
    const navigation = useNavigation<any>();

    const [prompt, setPrompt] = useState("");
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            Alert.alert("Campo requerido", "Escribe una descripción del puesto.");
            return;
        }

        try {
            setLoading(true);

            const jobRole = await JobRoleService.generateJobRoleFromText(prompt);
            console.log(jobRole);

            navigation.navigate("CreateJobRole", {
                jobRole: jobRole,
            });
        } catch (error: any) {
            Alert.alert(
                "Error",
                error?.response?.data?.message || "No se pudo generar el puesto."
            );
        } finally {
            setLoading(false);
        }
    };

    const examplePrompt =
        "Por favor ayúdame a crear un puesto para una persona que trabaja en el campo revisando flores de cosecha. Debe inspeccionar la calidad de las flores, identificar plagas o enfermedades, generar reportes, verificar estándares de calidad y coordinar acciones correctivas con el equipo agrícola.";

    return (
        <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >            <ScrollView contentContainerStyle={styles.container}>
                    <Text style={styles.title}>Crear puesto con IA</Text>

                    <Text style={styles.description}>
                        Describe el puesto que necesitas crear. La IA generará el cargo,
                        skills y responsabilidades.
                    </Text>

                    <Text style={styles.label}>Descripción del puesto</Text>

                    <TextInput
                        style={styles.textArea}
                        value={prompt}
                        onChangeText={setPrompt}
                        placeholder="Ejemplo: Necesito un puesto para una persona que revise flores de cosecha..."
                        placeholderTextColor="#9CA3AF"
                        multiline
                        textAlignVertical="top"
                    />

                    <TouchableOpacity
                        style={styles.exampleButton}
                        onPress={() => setPrompt(examplePrompt)}
                    >
                        <Text style={styles.exampleButtonText}>
                            Usar ejemplo
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.generateButton,
                            loading && styles.generateButtonDisabled,
                        ]}
                        onPress={handleGenerate}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <Text style={styles.generateButtonText}>
                                Generar puesto
                            </Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => navigation.goBack()}
                        disabled={loading}
                    >
                        <Text style={styles.cancelButtonText}>
                            Cancelar
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    safeArea: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    container: {
        padding: 20,
    },

    title: {
        fontSize: 26,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 8,
    },

    description: {
        fontSize: 15,
        color: "#6B7280",
        lineHeight: 22,
        marginBottom: 24,
    },

    label: {
        fontSize: 15,
        fontWeight: "600",
        color: "#374151",
        marginBottom: 8,
    },

    textArea: {
        minHeight: 180,
        backgroundColor: "#FFF",
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 12,
        padding: 14,
        fontSize: 15,
        color: "#111827",
    },

    exampleButton: {
        marginTop: 12,
        alignSelf: "flex-start",
    },

    exampleButtonText: {
        color: "#2563EB",
        fontWeight: "600",
    },

    generateButton: {
        backgroundColor: "#2563EB",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 24,
    },

    generateButtonDisabled: {
        opacity: 0.7,
    },

    generateButtonText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "700",
    },

    cancelButton: {
        paddingVertical: 14,
        alignItems: "center",
        marginTop: 8,
    },

    cancelButtonText: {
        color: "#DC2626",
        fontWeight: "600",
    },
});