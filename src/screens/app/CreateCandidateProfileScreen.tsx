import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CandidateService from "../../services/CandidateService";
import { StackScreenProps } from "@react-navigation/stack";
import { AppStackParamList } from "../../navigation/typeNavigation";

type SelectedFile = {
    uri: string;
    name: string;
    mimeType: string;
};

type Props = StackScreenProps<AppStackParamList, "CreateCandidateProfile">;

export function CreateCandidateProfileScreen({ navigation }: Props) {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");

    const [file, setFile] = useState<SelectedFile | null>(null);
    const [loading, setLoading] = useState(false);

    const [files, setFiles] = useState<SelectedFile[]>([]);

    const pickDocument = async () => {
        const result = await DocumentPicker.getDocumentAsync({
            type: ["application/pdf", "image/*"],
            copyToCacheDirectory: true,
            multiple: true,
        });

        if (result.canceled) return;

        const newFiles = result.assets.map((asset) => ({
            uri: asset.uri,
            name: asset.name ?? "archivo",
            mimeType: asset.mimeType ?? "application/octet-stream",
        }));

        setFiles((prev) => [...prev, ...newFiles]);
    };

    const takePhoto = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
            Alert.alert("Permiso requerido", "Necesitamos permiso para usar la cámara.");
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
        });

        if (result.canceled) return;

        const asset = result.assets[0];

        setFiles((prev) => [
            ...prev,
            {
                uri: asset.uri,
                name: `cv-camera-${Date.now()}.jpg`,
                mimeType: asset.mimeType ?? "image/jpeg",
            },
        ]);
    };

    const handleSubmit = async () => {
        if (files.length === 0) {

            Alert.alert("Archivo requerido", "Sube tu CV en PDF o imagen.");
            return;
        }

        try {
            setLoading(true);

            const candidateResponse = await CandidateService.createProfile({
                files
            });

            // Alert.alert(
            //     "Perfil creado",
            //     "Tu perfil fue enviado correctamente."
            // );

            navigation.navigate("CreateCandidate", {
                candidate: candidateResponse.message,
            });

        } catch (error: any) {
            console.log(error);

            Alert.alert(
                "Error",
                error?.response?.data?.message ||
                "No se pudo crear el perfil."
            );
        } finally {
            setLoading(false);
        }
    };


    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.title}>Crear perfil</Text>
                <Text style={styles.subtitle}>
                    Sube tu CV en PDF o imagen para postularte.
                </Text>
                <Text style={styles.label}>Currículum y documentos</Text>
                <View style={styles.uploadBox}>
                    {files.length === 0 ? (
                        <>
                            <Feather name="upload-cloud" size={42} color="#2563EB" />

                            <Text style={styles.uploadTitle}>
                                Agrega tus documentos
                            </Text>

                            <Text style={styles.uploadDescription}>
                                Puedes subir PDFs, imágenes o tomar fotos.
                            </Text>
                        </>
                    ) : (
                        <>
                            <Text style={styles.filesTitle}>
                                Archivos seleccionados ({files.length})
                            </Text>

                            <ScrollView
                                style={styles.filesScroll}
                                nestedScrollEnabled
                                showsVerticalScrollIndicator={false}
                            >
                                {files.map((item, index) => {
                                    const isImage = item.mimeType?.startsWith("image/");

                                    return (
                                        <View
                                            key={`${item.uri}-${index}`}
                                            style={styles.fileItem}
                                        >
                                            {isImage ? (
                                                <Image
                                                    source={{ uri: item.uri }}
                                                    style={styles.filePreview}
                                                />
                                            ) : (
                                                <View style={styles.fileIcon}>
                                                    <Feather name="file-text" size={28} color="#DC2626" />
                                                </View>
                                            )}

                                            <View style={styles.fileInfo}>
                                                <Text style={styles.fileName} numberOfLines={1}>
                                                    {item.name}
                                                </Text>

                                                <Text style={styles.fileType}>
                                                    {isImage ? "Imagen" : "PDF"}
                                                </Text>
                                            </View>

                                            <TouchableOpacity
                                                style={styles.removeFileButton}
                                                onPress={() =>
                                                    setFiles((prev) =>
                                                        prev.filter((_, i) => i !== index)
                                                    )
                                                }
                                            >
                                                <Feather name="trash-2" size={18} color="#DC2626" />
                                            </TouchableOpacity>
                                        </View>
                                    );
                                })}
                            </ScrollView>
                        </>
                    )}
                </View>

                <View style={styles.actionsRow}>
                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={pickDocument}
                        disabled={loading}
                    >
                        <Feather name="folder" size={18} color="#2563EB" />
                        <Text style={styles.secondaryButtonText}>Archivo</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={takePhoto}
                        disabled={loading}
                    >
                        <Feather name="camera" size={18} color="#2563EB" />
                        <Text style={styles.secondaryButtonText}>Cámara</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={[
                        styles.submitButton,
                        loading && styles.submitButtonDisabled,
                    ]}
                    onPress={() => {
                        console.log("CLICK BOTON GUARDAR");
                        handleSubmit();
                    }}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={styles.submitButtonText}>
                            Crear perfil
                        </Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView >
    );
}

const styles = StyleSheet.create({
    uploadBox: {
        minHeight: 180,
        maxHeight: 340,
        backgroundColor: "#FFFFFF",
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: "#93C5FD",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        justifyContent: "center",
    },

    uploadTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
        marginTop: 12,
        textAlign: "center",
    },

    uploadDescription: {
        fontSize: 14,
        color: "#6B7280",
        textAlign: "center",
        marginTop: 6,
    },

    filesTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 12,
    },

    filesScroll: {
        maxHeight: 260,
    },

    fileItem: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F9FAFB",
        borderRadius: 12,
        padding: 10,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },

    filePreview: {
        width: 54,
        height: 54,
        borderRadius: 8,
    },

    fileIcon: {
        width: 54,
        height: 54,
        borderRadius: 8,
        backgroundColor: "#FEE2E2",
        justifyContent: "center",
        alignItems: "center",
    },

    fileInfo: {
        flex: 1,
        marginLeft: 12,
    },

    fileName: {
        fontSize: 14,
        fontWeight: "600",
        color: "#111827",
    },

    fileType: {
        fontSize: 12,
        color: "#6B7280",
        marginTop: 4,
    },

    removeFileButton: {
        padding: 8,
    },
    filesContainer: {
        marginBottom: 20,
    },

    safeArea: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },

    container: {
        padding: 20,
        paddingBottom: 40,
    },

    title: {
        fontSize: 28,
        fontWeight: "800",
        color: "#111827",
    },

    subtitle: {
        fontSize: 15,
        color: "#6B7280",
        marginTop: 6,
        marginBottom: 24,
    },

    formGroup: {
        marginBottom: 16,
    },

    label: {
        fontSize: 14,
        fontWeight: "700",
        color: "#374151",
        marginBottom: 8,
    },

    input: {
        height: 50,
        backgroundColor: "#FFF",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        paddingHorizontal: 14,
        fontSize: 15,
        color: "#111827",
    },



    previewImage: {
        width: 140,
        height: 180,
        borderRadius: 12,
        resizeMode: "cover",
        marginBottom: 10,
    },

    pdfPreview: {
        alignItems: "center",
        marginBottom: 10,
    },

    pdfText: {
        marginTop: 8,
        fontSize: 14,
        fontWeight: "600",
        color: "#374151",
    },


    removeButton: {
        marginTop: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: "#FEE2E2",
    },

    removeButtonText: {
        color: "#DC2626",
        fontWeight: "700",
    },

    actionsRow: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 24,
    },

    secondaryButton: {
        flex: 1,
        height: 48,
        borderRadius: 12,
        backgroundColor: "#EFF6FF",
        borderWidth: 1,
        borderColor: "#BFDBFE",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
    },

    secondaryButtonText: {
        color: "#2563EB",
        fontWeight: "700",
        marginLeft: 8,
    },

    submitButton: {
        height: 52,
        borderRadius: 14,
        backgroundColor: "#2563EB",
        justifyContent: "center",
        alignItems: "center",
    },

    submitButtonDisabled: {
        opacity: 0.7,
    },

    submitButtonText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "800",
    },
});