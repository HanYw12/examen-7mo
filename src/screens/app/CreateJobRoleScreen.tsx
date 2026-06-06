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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StackScreenProps } from "@react-navigation/stack";
import { Feather } from "@expo/vector-icons";
import { Dropdown } from "react-native-element-dropdown";

import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Skill } from "../../types/interfaces";
import { SkillService } from "../../services/SkillService.service";
import { JobRoleService } from "../../services/jobRole.service";
import { AppStackParamList, AuthStackParamList } from "../../navigation/typeNavigation";

interface JobRoleForm {
    title: string;
    area: string;
    vacantes: string;
    seniority: string;
    description: string;
    minExperienceYears: string;
    maxExperienceYears: string;
}

const steps = [
    "Información",
    "Experiencia",
    "Skills",
    "Responsabilidades",
    "Confirmar",
];

type Props = StackScreenProps<AppStackParamList, "CreateJobRole">;

type DropdownSkillItem = {
    label: string;
    value: string;
    original: Skill;
    isNew?: boolean;
};

export const CreateJobRoleScreen = ({ route, navigation }: Props) => {
    const jobRole = route.params?.jobRole;
    
    const isEdit = !!jobRole?.id;

    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [skillSearchText, setSkillSearchText] = useState("");

    const handleSearchSkill = (index: number, text: string) => {
        setSkillSearchTexts((prev) => ({
            ...prev,
            [index]: text,
        }));

        searchSkills(index, text);
    };
    const [form, setForm] = useState<JobRoleForm>({
        title: "",
        area: "",
        vacantes: "",
        seniority: "",
        description: "",
        minExperienceYears: "",
        maxExperienceYears: "",
    });

    const [requiredSkills, setrequiredSkills] = useState<(Skill | null)[]>([null]);
    const [skillSuggestions, setSkillSuggestions] = useState<Record<number, Skill[]>>({});
    const [skillSearchTexts, setSkillSearchTexts] = useState<Record<number, string>>({});
    const [responsibilities, setResponsibilities] = useState<string[]>([""]);

    useEffect(() => {
        if (!jobRole) return;

        setForm({
            title: jobRole.title ?? "",
            area: jobRole.area ?? "",
            vacantes: String(jobRole.vacantes ?? ""),
            seniority: jobRole.seniority ?? "",
            description: jobRole.description ?? "",
            minExperienceYears: String(jobRole.minExperienceYears ?? ""),
            maxExperienceYears: String(jobRole.maxExperienceYears ?? ""),
        });

        setrequiredSkills(
            Array.isArray(jobRole.requiredSkills) && jobRole.requiredSkills.length
                ? (jobRole.requiredSkills as unknown as Skill[])
                : [null]
        );

        setResponsibilities(
            jobRole.responsibilities?.length ? jobRole.responsibilities : [""]
        );
    }, [jobRole]);

    const handleChange = (key: keyof JobRoleForm, value: string) => {
        setForm((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const updateResponsibility = (index: number, value: string) => {
        setResponsibilities((prev) => {
            const copy = [...prev];
            copy[index] = value;
            return copy;
        });
    };

    const addResponsibility = () => {
        setResponsibilities((prev) => [...prev, ""]);
    };

    const removeResponsibility = (index: number) => {
        setResponsibilities((prev) => prev.filter((_, i) => i !== index));
    };

    const searchSkills = async (index: number, value: string) => {
        if (!value.trim()) {
            setSkillSuggestions((prev) => ({
                ...prev,
                [index]: [],
            }));
            return;
        }

        const result = await SkillService.search(value, 0, 20);

        setSkillSuggestions((prev) => ({
            ...prev,
            [index]: result.content,
        }));
    };

    const selectSkill = (index: number, item: Skill) => {
        setrequiredSkills((prev) => {
            const copy = [...prev];
            copy[index] = item;
            return copy;
        });

        setSkillSuggestions((prev) => ({
            ...prev,
            [index]: [
                item,
                ...(prev[index] ?? []).filter((s) => s.skill !== item.skill),
            ],
        }));

        setSkillSearchTexts((prev) => ({
            ...prev,
            [index]: "",
        }));
    };

    const addSkill = () => {
        setrequiredSkills((prev) => [...prev, null]);
    };

    const removeSkill = (index: number) => {
        setrequiredSkills((prev) => prev.filter((_, i) => i !== index));

        setSkillSuggestions((prev) => {
            const copy = { ...prev };
            delete copy[index];
            return copy;
        });
    };

    const confirmRemoveSkill = (index: number) => {
        const selectedSkill = requiredSkills[index];

        Alert.alert(
            "Eliminar skill",
            `¿Seguro que deseas eliminar "${selectedSkill?.skill ?? "esta skill"}"?`,
            [
                {
                    text: "Cancelar",
                    style: "cancel",
                },
                {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            if (isEdit && jobRole?.id && selectedSkill?.skill) {
                                await JobRoleService.deleteSkill(
                                    jobRole.id,
                                    selectedSkill.skill
                                );
                            }

                            removeSkill(index);
                        } catch (error) {
                            Alert.alert("Error", "No se pudo eliminar la skill");
                        }
                    },
                },
            ]
        );
    };

    const nextStep = () => {
        if (step === 0 && (!form.title || !form.area || !form.vacantes)) {
            Alert.alert("Campos requeridos", "Ingresa cargo, área y vacantes");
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
    const createAndSelectSkill = (index: number, skillName: string) => {
        const newSkill: Skill = {
            id: 0,
            skill: skillName.trim(),
        };

        selectSkill(index, newSkill);

        setSkillSearchText("");
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);

            const payload = {
                title: form.title,
                area: form.area,
                vacantes: Number(form.vacantes),
                seniority: form.seniority,
                description: form.description,
                minExperienceYears: Number(form.minExperienceYears),
                maxExperienceYears: Number(form.maxExperienceYears),
                requiredSkills: requiredSkills
                    .filter((item): item is Skill => item !== null)
                    .map((item) => ({
                        skill: item.skill,
                    })),
                responsibilities: responsibilities
                    .map((item) => item.trim())
                    .filter(Boolean),
            };

            if (isEdit && jobRole?.id) {
                await JobRoleService.update(jobRole.id, payload);
                Alert.alert("Éxito", "Puesto actualizado correctamente");
                navigation.navigate("Home")
            } else {
                await JobRoleService.create(payload);
                Alert.alert("Éxito", "Puesto creado correctamente");
                navigation.navigate("Home")
            }
        } catch (error) {
            console.log(error);
            Alert.alert("Error", "No se pudo guardar el puesto");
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
                            label="Nombre del cargo"
                            placeholder="Ej: Desarrollador Frontend"
                            value={form.title}
                            onChangeText={(value) => handleChange("title", value)}
                        />

                        <Input
                            label="Área"
                            placeholder="Ej: Tecnología"
                            value={form.area}
                            onChangeText={(value) => handleChange("area", value)}
                        />

                        <Input
                            label="Vacantes"
                            placeholder="Ej: 2"
                            value={form.vacantes}
                            onChangeText={(value) => handleChange("vacantes", value)}
                            keyboardType="numeric"
                        />

                        <Input
                            label="Seniority"
                            placeholder="Ej: Junior, Semi Senior, Senior"
                            value={form.seniority}
                            onChangeText={(value) => handleChange("seniority", value)}
                        />

                        <Input
                            label="Descripción"
                            placeholder="Describe el puesto"
                            value={form.description}
                            onChangeText={(value) => handleChange("description", value)}
                            multiline
                        />
                    </>
                );

            case 1:
                return (
                    <>
                        <Text style={styles.title}>Experiencia requerida</Text>

                        <Input
                            label="Experiencia mínima"
                            placeholder="Ej: 1"
                            value={form.minExperienceYears}
                            onChangeText={(value) =>
                                handleChange("minExperienceYears", value)
                            }
                            keyboardType="numeric"
                        />

                        <Input
                            label="Experiencia máxima"
                            placeholder="Ej: 3"
                            value={form.maxExperienceYears}
                            onChangeText={(value) =>
                                handleChange("maxExperienceYears", value)
                            }
                            keyboardType="numeric"
                        />
                    </>
                );

            case 2:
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
                                        ? `Crear skill "${item.skill}"`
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
                                                placeholder="Seleccionar skill"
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

            case 3:
                return (
                    <>
                        <Text style={styles.title}>Responsabilidades</Text>

                        {responsibilities.map((responsibility, index) => (
                            <View key={index} style={styles.arrayItem}>
                                <Input
                                    label={`Responsabilidad ${index + 1}`}
                                    placeholder="Ej: Crear componentes reutilizables"
                                    value={responsibility}
                                    onChangeText={(value) =>
                                        updateResponsibility(index, value)
                                    }
                                    multiline
                                />

                                {responsibilities.length > 1 && (
                                    <Button
                                        title="Eliminar responsabilidad"
                                        onPress={() => removeResponsibility(index)}
                                    />
                                )}
                            </View>
                        ))}

                        <Button
                            title="+ Agregar responsabilidad"
                            onPress={addResponsibility}
                        />
                    </>
                );

            case 4:
                return (
                    <>
                        <Text style={styles.title}>Confirmar puesto</Text>

                        <Text style={styles.summary}>Cargo: {form.title}</Text>
                        <Text style={styles.summary}>Área: {form.area}</Text>
                        <Text style={styles.summary}>Vacantes: {form.vacantes}</Text>
                        <Text style={styles.summary}>Seniority: {form.seniority}</Text>
                        <Text style={styles.summary}>
                            Experiencia: {form.minExperienceYears} -{" "}
                            {form.maxExperienceYears} años
                        </Text>

                        <Text style={styles.sectionTitle}>Skills</Text>

                        {requiredSkills
                            .filter((item): item is Skill => item !== null)
                            .map((skill, index) => (
                                <Text key={index} style={styles.summary}>
                                    • {skill.skill}
                                </Text>
                            ))}

                        <Text style={styles.sectionTitle}>Responsabilidades</Text>

                        {responsibilities.filter(Boolean).map((item, index) => (
                            <Text key={index} style={styles.summary}>
                                • {item}
                            </Text>
                        ))}
                    </>
                );

            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                {renderStepper()}

                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="always"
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
                                title={isEdit ? "Editar puesto" : "Guardar puesto"}
                                onPress={handleSubmit}
                                loading={loading}
                                style={styles.nextButton}
                            />
                        )}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    createSkillButton: {
        marginTop: 8,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: "#E8F0FE",
        alignItems: "center",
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
    },
    stepper: {
        paddingTop: 10,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    stepItem: {
        alignItems: "center",
        flex: 1,
    },
    stepCircle: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: "#E2E8F0",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 6,
    },
    stepCircleActive: {
        backgroundColor: "#4F46E5",
    },
    stepNumber: {
        color: "#64748B",
        fontWeight: "700",
    },
    stepNumberActive: {
        color: "#FFFFFF",
    },
    stepLabel: {
        fontSize: 10,
        color: "#64748B",
        textAlign: "center",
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
    skillRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    skillInput: {
        flex: 1,
    },
    deleteSkillButton: {
        marginLeft: 10,
        padding: 10,
        marginTop: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 8,
        color: "#374151",
    },
    dropdown: {
        height: 50,
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 8,
        paddingHorizontal: 12,
        backgroundColor: "#FFFFFF",
    },
    dropdownContainer: {
        borderRadius: 8,
        borderColor: "#D1D5DB",
    },
    placeholderStyle: {
        fontSize: 15,
        color: "#9CA3AF",
    },
    selectedTextStyle: {
        fontSize: 15,
        color: "#111827",
    },
    inputSearchStyle: {
        height: 42,
        fontSize: 15,
        color: "#111827",
    },
    summary: {
        fontSize: 15,
        color: "#2D3748",
        marginBottom: 8,
    },
    actions: {
        flexDirection: "row",
        gap: 12,
        marginTop: 28,
    },
    backButton: {
        flex: 1,
        backgroundColor: "#CBD5E1",
    },
    nextButton: {
        flex: 1,
    },
});