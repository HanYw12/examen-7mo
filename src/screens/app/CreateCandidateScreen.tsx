import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
    StyleSheet,
    TouchableOpacity,
    Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StackScreenProps } from "@react-navigation/stack";
import { Feather } from "@expo/vector-icons";
import { Dropdown } from "react-native-element-dropdown";
import DateTimePicker from '@react-native-community/datetimepicker';

import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { AppStackParamList } from "../../navigation/typeNavigation";
import { SkillService } from "../../services/SkillService.service";
import CandidateService from "../../services/CandidateService";
import { CandidateRequest, CandidateResponse } from "../../types/interfaces";

// Tipos
interface CandidateForm {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    estado: string;
    githubUrl: string;
    linkedinUrl: string;
    portfolioUrl: string;
    username: string;
}

interface CandidateExperience {
    company: string;
    position: string;
    duration: number | null;
    description: string;
    startDate: Date | null;
    endDate: Date | null;
}

interface Skill {
    id: number;
    skill: string;
}

interface DropdownSkillItem {
    label: string;
    value: string;
    original: Skill;
    isNew: boolean;
}

const steps = [
    "Información",
    "Redes",
    "Experiencia",
    "Skills",
    "Confirmar",
];

type Props = StackScreenProps<AppStackParamList, "CreateCandidate">;

export const CreateCandidateScreen = ({ route, navigation }: Props) => {
    const { candidate } = route.params;

    const isEdit = !!candidate?.id;

    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState<CandidateForm>({
        fullName: "",
        email: "",
        phone: "",
        location: "",
        estado: "ACTIVO",
        githubUrl: "",
        linkedinUrl: "",
        portfolioUrl: "",
        username: "",
    });

    const [experiences, setExperiences] = useState<CandidateExperience[]>([
        {
            company: "",
            position: "",
            duration: null,
            description: "",
            startDate: null,
            endDate: null,
        },
    ]);

    // Estado para el date picker
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [currentDatePicker, setCurrentDatePicker] = useState<{
        index: number;
        type: 'startDate' | 'endDate';
        value: Date;
    } | null>(null);

    // Skills con nueva funcionalidad
    const [requiredSkills, setRequiredSkills] = useState<(Skill | null)[]>([null]);
    const [skillSuggestions, setSkillSuggestions] = useState<Record<number, Skill[]>>({});
    const [skillSearchTexts, setSkillSearchTexts] = useState<Record<number, string>>({});

    useEffect(() => {
        if (!candidate) return;

        setForm({
            fullName: candidate.fullName ?? "",
            email: candidate.email ?? "",
            phone: candidate.phone ?? "",
            location: candidate.location ?? "",
            estado: candidate.estado ?? "ACTIVO",
            githubUrl: candidate.githubUrl ?? "",
            linkedinUrl: candidate.linkedinUrl ?? "",
            portfolioUrl: candidate.portfolioUrl ?? "",
            username: candidate.username ?? "",
        });

        setExperiences(
            Array.isArray(candidate.experiences) && candidate.experiences.length
                ? candidate.experiences.map((item: any) => ({
                    company: item.company ?? "",
                    position: item.position ?? "",
                    description: item.description ?? "",
                    duration: item.duration ?? null,
                    startDate: item.startDate ? new Date(item.startDate) : null,
                    endDate: item.endDate ? new Date(item.endDate) : null,
                }))
                : [
                    {
                        company: "",
                        position: "",
                        duration: null,
                        description: "",
                        startDate: null,
                        endDate: null,
                    },
                ]
        );

        // Cargar skills existentes del candidato
        if (Array.isArray(candidate.skills) && candidate.skills.length) {
            const loadedSkills = candidate.skills.map((item: any) => ({
                id: item.id ?? 0,
                skill: item.skill ?? item.name ?? "",
            }));
            setRequiredSkills(loadedSkills);
        } else {
            setRequiredSkills([null]);
        }
    }, [candidate]);

    const handleChange = (key: keyof CandidateForm, value: string) => {
        setForm((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const updateExperience = (
        index: number,
        key: keyof CandidateExperience,
        value: string | number | Date | null
    ) => {
        setExperiences((prev) => {
            const copy = [...prev];
            copy[index] = {
                ...copy[index],
                [key]: value,
            };
            return copy;
        });
    };

    const addExperience = () => {
        setExperiences((prev) => [
            ...prev,
            {
                company: "",
                position: "",
                duration: null,
                description: "",
                startDate: null,
                endDate: null,
            },
        ]);
    };

    const removeExperience = (index: number) => {
        setExperiences((prev) => prev.filter((_, i) => i !== index));
    };

    // Funciones para el date picker
    const openDatePicker = (index: number, type: 'startDate' | 'endDate', currentValue: Date | null) => {
        setCurrentDatePicker({
            index,
            type,
            value: currentValue || new Date(),
        });
        setShowDatePicker(true);
    };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }

        if (selectedDate && currentDatePicker) {
            updateExperience(
                currentDatePicker.index,
                currentDatePicker.type,
                selectedDate
            );
        }

        if (Platform.OS === 'ios') {
            // Para iOS, cerramos después de un pequeño delay
            setTimeout(() => {
                setShowDatePicker(false);
                setCurrentDatePicker(null);
            }, 100);
        } else {
            setCurrentDatePicker(null);
        }
    };

    // Funciones para Skills
    const handleSearchSkill = async (index: number, text: string) => {
        setSkillSearchTexts((prev) => ({
            ...prev,
            [index]: text,
        }));

        await searchSkills(index, text);
    };

    const searchSkills = async (index: number, value: string) => {
        if (!value.trim()) {
            setSkillSuggestions((prev) => ({
                ...prev,
                [index]: [],
            }));
            return;
        }

        try {
            const result = await SkillService.search(value, 0, 20);
            setSkillSuggestions((prev) => ({
                ...prev,
                [index]: result.content,
            }));
        } catch (error) {
            console.error("Error searching skills:", error);
            setSkillSuggestions((prev) => ({
                ...prev,
                [index]: [],
            }));
        }
    };

    const selectSkill = (index: number, skill: Skill) => {
        setRequiredSkills((prev) => {
            const copy = [...prev];
            copy[index] = skill;
            return copy;
        });

        setSkillSearchTexts((prev) => ({
            ...prev,
            [index]: "",
        }));

        setSkillSuggestions((prev) => ({
            ...prev,
            [index]: [],
        }));
    };

    const addSkill = () => {
        setRequiredSkills((prev) => [...prev, null]);
    };

    const removeSkill = (index: number) => {
        setRequiredSkills((prev) => prev.filter((_, i) => i !== index));
        setSkillSearchTexts((prev) => {
            const newState = { ...prev };
            delete newState[index];
            return newState;
        });
        setSkillSuggestions((prev) => {
            const newState = { ...prev };
            delete newState[index];
            return newState;
        });
    };

    const nextStep = () => {
        if (
            step === 0 &&
            (!form.fullName.trim() || !form.email.trim() || !form.phone.trim())
        ) {
            Alert.alert(
                "Campos requeridos",
                "Ingresa nombre completo, email y teléfono"
            );
            return;
        }

        if (step < steps.length - 1) {
            setStep(step + 1);
        }
    };

    const prevStep = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    };

    const formatDateForPayload = (date: Date | null): string | null => {
        if (!date) return null;
        return date.toISOString().split('T')[0];
    };

    const formatDateForDisplay = (date: Date | null): string => {
        if (!date) return "";
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);

            const payload: CandidateRequest = {
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                location: form.location.trim(),
                estado: form.estado || "ACTIVO",
                githubUrl: form.githubUrl.trim() || null,
                linkedinUrl: form.linkedinUrl.trim() || null,
                portfolioUrl: form.portfolioUrl.trim() || null,
                username: form.username.trim() || null,
                experiences: experiences
                    .filter(
                        (item) =>
                            item.company.trim() ||
                            item.position.trim() ||
                            item.description.trim()
                    )
                    .map((item) => ({
                        company: item.company.trim(),
                        position: item.position.trim(),
                        description: item.description.trim(),
                        duration: item.duration,
                        startDate: formatDateForPayload(item.startDate),
                        endDate: formatDateForPayload(item.endDate),
                    })),
                skills: requiredSkills
                    .filter((skill): skill is Skill => skill !== null && skill.skill.trim() !== "")
                    .map((skill) => ({
                        id: skill.id === 0 ? undefined : skill.id,
                        skill: skill.skill.trim(),
                    })),
            };

            CandidateService.createCandidate(payload);

            // navigation.navigate("Home");
        } catch (error) {
            Alert.alert("Error", "No se pudo guardar el candidato");
        } finally {
            setLoading(false);
        }
    };

    const renderStepper = () => (
        <View style={styles.stepper}>
            {steps.map((item, index) => (
                <TouchableOpacity
                    key={item}
                    style={styles.stepItem}
                    onPress={() => setStep(index)}
                >
                    <View
                        style={[
                            styles.stepCircle,
                            index <= step && styles.stepCircleActive,
                        ]}
                    >
                        <Text
                            style={[
                                styles.stepNumber,
                                index <= step && styles.stepNumberActive,
                            ]}
                        >
                            {index + 1}
                        </Text>
                    </View>

                    <Text
                        style={[
                            styles.stepLabel,
                            index === step && styles.stepLabelActive,
                        ]}
                    >
                        {item}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );

    const renderStepContent = () => {
        switch (step) {
            case 0:
                return (
                    <>
                        <Text style={styles.title}>Información básica</Text>

                        <Input
                            label="Nombre completo"
                            placeholder="Ej: Jhayret Villegas"
                            value={form.fullName}
                            onChangeText={(value) => handleChange("fullName", value)}
                        />

                        <Input
                            label="Email"
                            placeholder="Ej: jhaymvt@hotmail.com"
                            value={form.email}
                            onChangeText={(value) => handleChange("email", value)}
                            keyboardType="email-address"
                        />

                        <Input
                            label="Teléfono"
                            placeholder="Ej: 0968446966"
                            value={form.phone}
                            onChangeText={(value) => handleChange("phone", value)}
                            keyboardType="phone-pad"
                        />

                        <Input
                            label="Ubicación"
                            placeholder="Ej: Quito"
                            value={form.location}
                            onChangeText={(value) => handleChange("location", value)}
                        />

                        <Input
                            label="Estado"
                            placeholder="Ej: ACTIVO"
                            value={form.estado}
                            onChangeText={(value) => handleChange("estado", value)}
                        />
                    </>
                );

            case 1:
                return (
                    <>
                        <Text style={styles.title}>Redes y portafolio</Text>

                        <Input
                            label="GitHub"
                            placeholder="https://github.com/usuario"
                            value={form.githubUrl}
                            onChangeText={(value) => handleChange("githubUrl", value)}
                        />

                        <Input
                            label="LinkedIn"
                            placeholder="https://linkedin.com/in/usuario"
                            value={form.linkedinUrl}
                            onChangeText={(value) => handleChange("linkedinUrl", value)}
                        />

                        <Input
                            label="Portafolio"
                            placeholder="https://miportafolio.com"
                            value={form.portfolioUrl}
                            onChangeText={(value) => handleChange("portfolioUrl", value)}
                        />

                        <Input
                            label="Username"
                            placeholder="Ej: jhayretv"
                            value={form.username}
                            onChangeText={(value) => handleChange("username", value)}
                        />
                    </>
                );

            case 2:
                return (
                    <>
                        <Text style={styles.title}>Experiencia</Text>

                        {experiences.map((experience, index) => (
                            <View key={index} style={styles.arrayItem}>
                                <View style={styles.arrayHeader}>
                                    <Text style={styles.sectionTitle}>
                                        Experiencia {index + 1}
                                    </Text>

                                    {experiences.length > 1 && (
                                        <TouchableOpacity
                                            style={styles.deleteButton}
                                            onPress={() => removeExperience(index)}
                                        >
                                            <Feather name="trash-2" size={20} color="#DC2626" />
                                        </TouchableOpacity>
                                    )}
                                </View>

                                <Input
                                    label="Empresa"
                                    placeholder="Ej: Empresa ABC"
                                    value={experience.company}
                                    onChangeText={(value) =>
                                        updateExperience(index, "company", value)
                                    }
                                />

                                <Input
                                    label="Cargo"
                                    placeholder="Ej: Desarrollador Frontend"
                                    value={experience.position}
                                    onChangeText={(value) =>
                                        updateExperience(index, "position", value)
                                    }
                                />

                                <Input
                                    label="Descripción"
                                    placeholder="Describe las funciones realizadas"
                                    value={experience.description}
                                    onChangeText={(value) =>
                                        updateExperience(index, "description", value)
                                    }
                                    multiline
                                />

                                <Input
                                    label="Duración (meses)"
                                    placeholder="Ej: 24"
                                    value={experience.duration?.toString() ?? ""}
                                    onChangeText={(value) => {
                                        const numValue = value ? parseInt(value) : null;
                                        updateExperience(index, "duration", isNaN(numValue as number) ? null : numValue);
                                    }}
                                    keyboardType="numeric"
                                />

                                {/* Date Picker para Fecha Inicio */}
                                <TouchableOpacity
                                    onPress={() => openDatePicker(index, 'startDate', experience.startDate)}
                                >
                                    <View pointerEvents="none">
                                        <Input
                                            label="Fecha inicio"
                                            placeholder="Seleccionar fecha"
                                            value={formatDateForDisplay(experience.startDate)}
                                            editable={false}
                                        />
                                    </View>
                                </TouchableOpacity>

                                {/* Date Picker para Fecha Fin */}
                                <TouchableOpacity
                                    onPress={() => openDatePicker(index, 'endDate', experience.endDate)}
                                >
                                    <View pointerEvents="none">
                                        <Input
                                            label="Fecha fin"
                                            placeholder="Seleccionar fecha"
                                            value={formatDateForDisplay(experience.endDate)}
                                            editable={false}
                                        />
                                    </View>
                                </TouchableOpacity>
                            </View>
                        ))}

                        <Button
                            title="+ Agregar experiencia"
                            onPress={addExperience}
                        />
                    </>
                );

            case 3:
                return (
                    <>
                        <Text style={styles.title}>Skills</Text>

                        {requiredSkills.map((selectedSkill, index) => {
                            const suggestions = skillSuggestions[index] ?? [];
                            const searchText = skillSearchTexts[index]?.trim() ?? "";

                            const exists = suggestions.some(
                                (item) => item.skill.toLowerCase() === searchText.toLowerCase()
                            );

                            const createOption: Skill | null =
                                searchText && !exists
                                    ? {
                                        id: 0,
                                        skill: searchText,
                                    }
                                    : null;

                            const dataSource = [
                                ...(createOption ? [createOption] : []),
                                ...(selectedSkill ? [selectedSkill] : []),
                                ...suggestions,
                            ].filter(
                                (item, itemIndex, array) =>
                                    array.findIndex(
                                        (s) => s.skill.toLowerCase() === item.skill.toLowerCase()
                                    ) === itemIndex
                            );

                            const data: DropdownSkillItem[] = dataSource.map((item) => ({
                                label:
                                    item.id === 0
                                        ? `✨ Crear skill "${item.skill}"`
                                        : item.skill,
                                value:
                                    item.id === 0
                                        ? `new-${item.skill}`
                                        : String(item.id),
                                original: item,
                                isNew: item.id === 0,
                            }));

                            return (
                                <View key={index} style={styles.arrayItem}>
                                    <View style={styles.skillRow}>
                                        <View style={styles.skillInput}>
                                            <Text style={styles.label}>Skill {index + 1}</Text>

                                            <Dropdown
                                                style={styles.dropdown}
                                                containerStyle={styles.dropdownContainer}
                                                placeholderStyle={styles.placeholderStyle}
                                                selectedTextStyle={styles.selectedTextStyle}
                                                inputSearchStyle={styles.inputSearchStyle}
                                                data={data}
                                                labelField="label"
                                                valueField="value"
                                                search
                                                placeholder="🔍 Seleccionar o crear skill"
                                                searchPlaceholder="Buscar skill..."
                                                value={
                                                    selectedSkill
                                                        ? selectedSkill.id === 0
                                                            ? `new-${selectedSkill.skill}`
                                                            : String(selectedSkill.id)
                                                        : null
                                                }
                                                onChangeText={(text) => handleSearchSkill(index, text)}
                                                onChange={(item: DropdownSkillItem) =>
                                                    selectSkill(index, item.original)
                                                }
                                            />
                                        </View>

                                        {requiredSkills.length > 1 && (
                                            <TouchableOpacity
                                                style={styles.deleteSkillButton}
                                                onPress={() => removeSkill(index)}
                                            >
                                                <Feather name="trash-2" size={20} color="#DC2626" />
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            );
                        })}

                        <Button title="+ Agregar skill" onPress={addSkill} />
                    </>
                );

            case 4:
                return (
                    <>
                        <Text style={styles.title}>Confirmar candidato</Text>

                        <Text style={styles.summary}>Nombre: {form.fullName}</Text>
                        <Text style={styles.summary}>Email: {form.email}</Text>
                        <Text style={styles.summary}>Teléfono: {form.phone}</Text>
                        <Text style={styles.summary}>Ubicación: {form.location}</Text>
                        <Text style={styles.summary}>Estado: {form.estado}</Text>

                        <Text style={styles.sectionTitle}>Redes</Text>
                        <Text style={styles.summary}>
                            GitHub: {form.githubUrl || "No registrado"}
                        </Text>
                        <Text style={styles.summary}>
                            LinkedIn: {form.linkedinUrl || "No registrado"}
                        </Text>
                        <Text style={styles.summary}>
                            Portafolio: {form.portfolioUrl || "No registrado"}
                        </Text>

                        <Text style={styles.sectionTitle}>Experiencia</Text>

                        {experiences
                            .filter(
                                (item) =>
                                    item.company.trim() ||
                                    item.position.trim() ||
                                    item.description.trim()
                            )
                            .map((item, index) => (
                                <View key={index} style={styles.summaryBox}>
                                    <Text style={styles.summary}>
                                        • {item.position || "Cargo no registrado"}
                                    </Text>
                                    <Text style={styles.summary}>
                                        Empresa: {item.company || "No registrada"}
                                    </Text>
                                    <Text style={styles.summary}>
                                        Duración: {item.duration ? `${item.duration} meses` : "No especificada"}
                                    </Text>
                                    <Text style={styles.summary}>
                                        Periodo: {formatDateForDisplay(item.startDate)} - {formatDateForDisplay(item.endDate)}
                                    </Text>
                                </View>
                            ))}

                        <Text style={styles.sectionTitle}>Skills</Text>

                        {requiredSkills
                            .filter((skill): skill is Skill => skill !== null && skill.skill.trim() !== "")
                            .map((skill, index) => (
                                <Text key={index} style={styles.summary}>
                                    • {skill.skill} {skill.id === 0 && "(Nueva skill)"}
                                </Text>
                            ))}
                    </>
                );

            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <View style={styles.stepperContainer}>
                    {renderStepper()}
                </View>

                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="always"
                    showsVerticalScrollIndicator={false}
                >
                    {renderStepContent()}

                    <View style={styles.actions}>
                        {step > 0 && (
                            <Button
                                title="Atrás"
                                onPress={prevStep}
                                style={styles.backButton}
                            />
                        )}

                        {step < steps.length - 1 ? (
                            <Button
                                title="Siguiente"
                                onPress={nextStep}
                                style={styles.nextButton}
                            />
                        ) : (
                            <Button
                                title={isEdit ? "Editar candidato" : "Guardar candidato"}
                                onPress={handleSubmit}
                                loading={loading}
                                style={styles.nextButton}
                            />
                        )}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Date Picker Modal */}
            {(showDatePicker && currentDatePicker) && (
                Platform.OS === 'ios' ? (
                    <Modal
                        transparent={true}
                        animationType="slide"
                        visible={showDatePicker}
                        onRequestClose={() => setShowDatePicker(false)}
                    >
                        <TouchableOpacity
                            style={styles.modalOverlay}
                            activeOpacity={1}
                            onPress={() => setShowDatePicker(false)}
                        >
                            <View style={styles.modalContent}>
                                <View style={styles.modalHeader}>
                                    <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                                        <Text style={styles.modalButton}>Cancelar</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                                        <Text style={[styles.modalButton, styles.modalButtonConfirm]}>Confirmar</Text>
                                    </TouchableOpacity>
                                </View>
                                <DateTimePicker
                                    value={currentDatePicker.value}
                                    mode="date"
                                    display="spinner"
                                    onChange={handleDateChange}
                                    locale="es-ES"
                                />
                            </View>
                        </TouchableOpacity>
                    </Modal>
                ) : (
                    <DateTimePicker
                        value={currentDatePicker.value}
                        mode="date"
                        display="default"
                        onChange={handleDateChange}
                        locale="es-ES"
                    />
                )
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    stepperContainer: {
        paddingTop: Platform.OS === "ios" ? 10 : 20,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
        paddingBottom: 12,
    },
    safeArea: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    flex: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    container: {
        paddingLeft: 20,
        paddingRight: 20,
        paddingBottom: 40,
        paddingTop: 20,
    },
    stepper: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 16,
    },
    stepItem: {
        alignItems: "center",
        flex: 1,
    },
    stepCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#E2E8F0",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 8,
    },
    stepCircleActive: {
        backgroundColor: "#4F46E5",
    },
    stepNumber: {
        fontSize: 14,
        color: "#64748B",
        fontWeight: "700",
    },
    stepNumberActive: {
        color: "#FFFFFF",
    },
    stepLabel: {
        fontSize: 11,
        color: "#64748B",
        textAlign: "center",
        fontWeight: "500",
    },
    stepLabelActive: {
        color: "#4F46E5",
        fontWeight: "700",
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        color: "#1A202C",
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: "700",
        color: "#1A202C",
        marginTop: 18,
        marginBottom: 8,
    },
    arrayItem: {
        marginBottom: 16,
    },
    arrayHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    skillRow: {
        flexDirection: "row",
        alignItems: "flex-start",
    },
    skillInput: {
        flex: 1,
    },
    deleteButton: {
        padding: 10,
    },
    deleteSkillButton: {
        marginLeft: 10,
        padding: 10,
        marginTop: 28,
    },
    summary: {
        fontSize: 15,
        color: "#2D3748",
        marginBottom: 8,
    },
    summaryBox: {
        marginBottom: 12,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
    },
    actions: {
        flexDirection: "row",
        gap: 12,
        marginTop: 28,
        marginBottom: 20,
    },
    backButton: {
        flex: 1,
        backgroundColor: "#CBD5E1",
    },
    nextButton: {
        flex: 1,
    },
    dropdown: {
        height: 50,
        borderColor: '#E2E8F0',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        backgroundColor: '#FFFFFF',
    },
    dropdownContainer: {
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E8F0',
    },
    placeholderStyle: {
        fontSize: 16,
        color: '#94A3B8',
    },
    selectedTextStyle: {
        fontSize: 16,
        color: '#1A202C',
    },
    inputSearchStyle: {
        height: 40,
        fontSize: 16,
        color: '#1A202C',
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#4A5568',
        marginBottom: 8,
    },
    // Estilos para el modal de iOS
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    modalButton: {
        fontSize: 16,
        color: '#4F46E5',
        fontWeight: '500',
    },
    modalButtonConfirm: {
        fontWeight: '600',
    },
});