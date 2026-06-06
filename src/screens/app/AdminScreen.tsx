import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Modal,
} from "react-native";
import { StackScreenProps } from "@react-navigation/stack";
import { AppStackParamList, AuthStackParamList } from "../../navigation/typeNavigation";
import { SafeAreaView } from "react-native-safe-area-context";
import { JobRoleService } from "../../services/jobRole.service";
import { JobRole } from "../../types/interfaces";
import { TextInput } from "react-native-gesture-handler";
import { Feather } from "@expo/vector-icons";

type Props = StackScreenProps<AppStackParamList, "Admin">;


export const AdminScreen = ({ navigation }: Props) => {
    const [jobRoles, setJobRoles] = useState<JobRole[]>([]);
    const [loading, setLoading] = useState(false);
    const [showCreateOptions, setShowCreateOptions] = useState(false);
    const [search, setSearch] = useState("");

    const filteredJobRoles = jobRoles.filter((job) => {
        const value = search.toLowerCase();

        return (
            job.title?.toLowerCase().includes(value) ||
            job.area?.toLowerCase().includes(value)
        );
    });

    const loadJobRoles = async () => {
        try {
            setLoading(true);

            const data = await JobRoleService.getByUser();

            setJobRoles(
                data.sort((a, b) => b.id - a.id)
            );
        } catch (error) {
            Alert.alert("Error", "No se pudieron cargar los puestos");
        } finally {
            setLoading(false);
        }
    };

    const handleActivate = async (id: number) => {
        const updated = await JobRoleService.changeStatus(id, "ACTIVE");
        loadJobRoles();
    };
    const handleFinish = async (id: number) => {
        const updated = await JobRoleService.changeStatus(id, "CLOSED");
        loadJobRoles();
    };

    useEffect(() => {
        loadJobRoles();
    }, []);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "ACTIVE":
                return styles.statusActive;
            case "CLOSED":
                return styles.statusClosed;
            case "DRAFT":
                return styles.statusDraft;
            default:
                return styles.statusDefault;
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case "ACTIVE":
                return "Activo";
            case "CLOSED":
                return "Cerrado";
            case "DRAFT":
                return "Borrador";
            default:
                return status;
        }
    };

    const renderItem = ({ item }: { item: JobRole }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.area}>{item.area}</Text>
                </View>

                <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
                    <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
                </View>
            </View>

            <View style={styles.infoRow}>
                <Text style={styles.infoText}>Vacantes: {item.vacantes}</Text>
                <Text style={styles.infoText}>Seniority: {item.seniority}</Text>
            </View>

            <View style={styles.actionsContainer}>
                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() =>
                        navigation.navigate("CreateJobRole", {
                            jobRole: item,
                        })
                    }
                >
                    <Text style={styles.editButtonText}>Editar</Text>
                </TouchableOpacity>

                {/* <TouchableOpacity
                    style={styles.postulanteButton}
                    onPress={() => {
                        navigation.navigate("CreateJobRole", {
                            jobRole: item,
                        });
                    }}
                >
                    <Text style={styles.postulanteText}>
                        Postulantes
                    </Text>
                </TouchableOpacity> */}

                {item.status === "ACTIVE" ? (
                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={() => handleFinish(item.id)}
                    >
                        <Text style={styles.closeButtonText}>
                            Finalizar
                        </Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={styles.activateButton}
                        onPress={() => handleActivate(item.id)}
                    >
                        <Text style={styles.activateButtonText}>
                            Activar
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        </View >
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <View>
                        <Text style={styles.screenTitle}>Puestos</Text>
                        <Text style={styles.screenSubtitle}>Lista de puestos creados</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.createButton}
                        onPress={() => setShowCreateOptions(true)}
                    >
                        <Text style={styles.createButtonText}>+ Crear</Text>
                    </TouchableOpacity>
                </View>
                <Modal
                    visible={showCreateOptions}
                    transparent={true}
                    animationType="fade"
                    onRequestClose={() => setShowCreateOptions(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContainer}>

                            <Text style={styles.modalTitle}>
                                ¿Cómo deseas crear el puesto?
                            </Text>

                            <TouchableOpacity
                                style={styles.optionButton}
                                onPress={() => {
                                    setShowCreateOptions(false);
                                    navigation.navigate("CreateJobRoleAI");
                                }}
                            >
                                <Text style={styles.optionText}>
                                    🤖 Crear con IA
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.optionButton}
                                onPress={() => {
                                    setShowCreateOptions(false);
                                    navigation.navigate("CreateJobRole");
                                }}
                            >
                                <Text style={styles.optionText}>
                                    ✍️ Crear Manualmente
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.cancelButton}
                                onPress={() => setShowCreateOptions(false)}
                            >
                                <Text style={styles.cancelText}>
                                    Cancelar
                                </Text>
                            </TouchableOpacity>

                        </View>
                    </View>
                </Modal>
                <View style={styles.searchContainer}>
                    <Feather
                        name="search"
                        size={18}
                        color="#6B7280"
                        style={styles.searchIcon}
                    />

                    <TextInput
                        style={styles.searchInput}
                        placeholder="Buscar por título o área..."
                        value={search}
                        onChangeText={setSearch}
                        placeholderTextColor="#9CA3AF"
                    />
                </View>
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" />
                        <Text style={styles.loadingText}>Cargando puestos...</Text>
                    </View>
                ) : (
                    <FlatList
                        data={filteredJobRoles}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={renderItem}
                        refreshing={loading}
                        onRefresh={loadJobRoles}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyTitle}>No hay puestos</Text>
                                <Text style={styles.emptyText}>
                                    Crea tu primer puesto para empezar.
                                </Text>
                            </View>
                        }
                        contentContainerStyle={
                            jobRoles.length === 0 ? styles.emptyList : styles.list
                        }
                    />
                )}
            </View>
        </SafeAreaView>

    );

};

const styles = StyleSheet.create({
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFF",
        borderRadius: 12,
        paddingHorizontal: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },

    searchIcon: {
        marginRight: 8,
    },

    searchInput: {
        flex: 1,
        height: 48,
        fontSize: 15,
        color: "#111827",
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },

    modalContainer: {
        width: "85%",
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 20,
    },

    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 20,
    },

    optionButton: {
        backgroundColor: "#F3F4F6",
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
    },

    optionText: {
        fontSize: 16,
        textAlign: "center",
        fontWeight: "600",
    },

    cancelButton: {
        marginTop: 10,
        padding: 10,
    },

    cancelText: {
        textAlign: "center",
        color: "#DC2626",
        fontWeight: "600",
    },
    activateButton: {
        borderWidth: 1,
        borderColor: "#16A34A",
        backgroundColor: "#16A34A",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 10,
        marginLeft: 10,
    },

    activateButtonText: {
        color: "#FFF",
        fontWeight: "600",
    },
    closeButton: {
        borderWidth: 1,
        borderColor: "#DC2626",
        backgroundColor: "#FEE2E2",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 10,
        marginLeft: 10,
    },
    postulanteButton: {
        borderWidth: 1,
        borderColor: "#367085",
        backgroundColor: "#3670852f",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 10,
        marginLeft: 10,
    },
    postulanteText: {
        color: "#367085",
        fontWeight: "700",
    },
    closeButtonText: {
        color: "#DC2626",
        fontWeight: "700",
    },
    actionsContainer: {
        flexDirection: "row",
        justifyContent: "flex-end",
        marginTop: 12,
    },
    applicantsButton: {
        borderWidth: 1,
        borderColor: "#10B981",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 10,
    },
    safeArea: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
        padding: 20,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },
    screenTitle: {
        fontSize: 28,
        fontWeight: "800",
        color: "#1A202C",
    },
    screenSubtitle: {
        fontSize: 14,
        color: "#718096",
        marginTop: 4,
    },
    createButton: {
        backgroundColor: "#4F46E5",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
    },
    createButtonText: {
        color: "#FFFFFF",
        fontWeight: "700",
    },
    list: {
        paddingBottom: 24,
    },
    card: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        borderRadius: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginBottom: 12,
    },
    title: {
        fontSize: 18,
        fontWeight: "800",
        color: "#1A202C",
    },
    area: {
        fontSize: 14,
        color: "#64748B",
        marginTop: 4,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 999,
    },
    statusActive: {
        backgroundColor: "#DCFCE7",
    },
    statusClosed: {
        backgroundColor: "#FEE2E2",
    },
    statusDraft: {
        backgroundColor: "#FEF3C7",
    },
    statusDefault: {
        backgroundColor: "#E2E8F0",
    },
    statusText: {
        fontSize: 12,
        fontWeight: "700",
        color: "#1A202C",
    },
    infoRow: {
        gap: 6,
        marginBottom: 14,
    },
    infoText: {
        fontSize: 14,
        color: "#334155",
    },
    editButton: {
        alignSelf: "flex-end",
        borderWidth: 1,
        borderColor: "#4F46E5",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 10,
    },
    editButtonText: {
        color: "#4F46E5",
        fontWeight: "700",
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
    },
    loadingText: {
        color: "#64748B",
    },
    emptyList: {
        flexGrow: 1,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: "800",
        color: "#1A202C",
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: "#718096",
        textAlign: "center",
    },
});