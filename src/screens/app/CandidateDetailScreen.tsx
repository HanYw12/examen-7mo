import React from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { StackScreenProps } from "@react-navigation/stack";
import { AppStackParamList } from "../../navigation/typeNavigation";



type Props = StackScreenProps<AppStackParamList, "CandidateDetail">;

export const CandidateDetailScreen = ({ route, navigation }: any) => {
    const { candidate } = route.params;
    console.log(candidate);

    const formatDate = (date?: string | null) => {
        if (!date) return "No especificado";
        return new Date(date).toLocaleDateString("es-EC");
    };

    const openUrl = (url?: string | null) => {
        if (url) Linking.openURL(url);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Feather name="arrow-left" size={24} color="#1A202C" />
                    </TouchableOpacity>

                    <Text style={styles.screenTitle}>Detalle del postulante</Text>
                </View>

                <View style={styles.profileCard}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {candidate?.fullName?.charAt(0) || "P"}
                        </Text>
                    </View>

                    <Text style={styles.name}>{candidate?.fullName}</Text>
                    <Text style={styles.location}>
                        <Feather name="map-pin" size={14} /> {candidate?.location || "Sin ubicación"}
                    </Text>

                    <View style={styles.statusBadge}>
                        <Text style={styles.statusText}>{candidate?.estado || "ACTIVO"}</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Información personal</Text>

                    <InfoRow icon="mail" label="Correo" value={candidate?.email} />
                    <InfoRow icon="phone" label="Teléfono" value={candidate?.phone} />
                    <InfoRow icon="user" label="Usuario" value={candidate?.username || "No especificado"} />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Enlaces</Text>

                    <LinkRow label="LinkedIn" value={candidate?.linkedinUrl} onPress={() => openUrl(candidate?.linkedinUrl)} />
                    <LinkRow label="GitHub" value={candidate?.githubUrl} onPress={() => openUrl(candidate?.githubUrl)} />
                    <LinkRow label="Portafolio" value={candidate?.portfolioUrl} onPress={() => openUrl(candidate?.portfolioUrl)} />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Experiencia laboral</Text>

                    {candidate?.experiences?.length > 0 ? (
                        candidate.experiences.map((exp: any) => (
                            <View key={exp.id} style={styles.experienceCard}>
                                <Text style={styles.experiencePosition}>
                                    {exp.position || "Cargo no especificado"}
                                </Text>

                                <Text style={styles.experienceCompany}>{exp.company}</Text>

                                <Text style={styles.experienceDate}>
                                    {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                                </Text>

                                {exp.description ? (
                                    <Text style={styles.description}>{exp.description}</Text>
                                ) : null}
                            </View>
                        ))
                    ) : (
                        <Text style={styles.emptyText}>No registra experiencia laboral.</Text>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Habilidades</Text>

                    <View style={styles.skillsContainer}>
                        {candidate?.skills?.length > 0 ? (
                            candidate.skills.map((item: any) => (
                                <View key={item.id} style={styles.skillBadge}>
                                    <Text style={styles.skillText}>{item.skill}</Text>
                                </View>
                            ))
                        ) : (
                            <Text style={styles.emptyText}>No registra habilidades.</Text>
                        )}
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const InfoRow = ({ icon, label, value }: any) => (
    <View style={styles.infoRow}>
        <Feather name={icon} size={18} color="#367085" />
        <View>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value || "No especificado"}</Text>
        </View>
    </View>
);

const LinkRow = ({ label, value, onPress }: any) => (
    <TouchableOpacity
        style={styles.linkRow}
        onPress={onPress}
        disabled={!value}
    >
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoValue, value && styles.linkText]}>
            {value || "No especificado"}
        </Text>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        marginBottom: 20,
    },
    screenTitle: {
        fontSize: 24,
        fontWeight: "800",
        color: "#1A202C",
    },
    profileCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 22,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 16,
    },
    avatar: {
        width: 82,
        height: 82,
        borderRadius: 41,
        backgroundColor: "#367085",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 12,
    },
    avatarText: {
        color: "#FFFFFF",
        fontSize: 34,
        fontWeight: "800",
    },
    name: {
        fontSize: 22,
        fontWeight: "800",
        color: "#1A202C",
    },
    location: {
        fontSize: 14,
        color: "#64748B",
        marginTop: 6,
    },
    statusBadge: {
        marginTop: 12,
        backgroundColor: "#DCFCE7",
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 999,
    },
    statusText: {
        color: "#166534",
        fontWeight: "700",
        fontSize: 12,
    },
    section: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "800",
        color: "#1A202C",
        marginBottom: 14,
    },
    infoRow: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 14,
    },
    infoLabel: {
        fontSize: 12,
        color: "#64748B",
        fontWeight: "600",
    },
    infoValue: {
        fontSize: 15,
        color: "#1E293B",
        marginTop: 2,
    },
    linkRow: {
        marginBottom: 14,
    },
    linkText: {
        color: "#367085",
        fontWeight: "700",
    },
    experienceCard: {
        backgroundColor: "#F8FAFC",
        borderRadius: 14,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    experiencePosition: {
        fontSize: 16,
        fontWeight: "800",
        color: "#1A202C",
    },
    experienceCompany: {
        fontSize: 14,
        color: "#367085",
        fontWeight: "700",
        marginTop: 4,
    },
    experienceDate: {
        fontSize: 13,
        color: "#64748B",
        marginTop: 6,
    },
    description: {
        fontSize: 14,
        color: "#334155",
        marginTop: 8,
    },
    skillsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    skillBadge: {
        backgroundColor: "#E0F2FE",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
    },
    skillText: {
        color: "#0369A1",
        fontWeight: "700",
        fontSize: 13,
    },
    emptyText: {
        color: "#718096",
        fontSize: 14,
    },
});