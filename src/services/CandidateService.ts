import { apiIa } from "../api/axios";
import { File, Paths } from "expo-file-system";
import { PDFDocument } from "pdf-lib";
import { CandidateRequest, CandidateResponse } from "../types/interfaces";

export type SelectedFile = {
    uri: string;
    name: string;
    mimeType: string;
};

const createPdfFromImages = async (
    images: SelectedFile[]
): Promise<SelectedFile> => {
    const pdfDoc = await PDFDocument.create();

    for (const image of images) {
        const imageFile = new File(image.uri);
        const imageBytes = await imageFile.bytes();

        const embeddedImage =
            image.mimeType === "image/png"
                ? await pdfDoc.embedPng(imageBytes)
                : await pdfDoc.embedJpg(imageBytes);

        const page = pdfDoc.addPage([
            embeddedImage.width,
            embeddedImage.height,
        ]);

        page.drawImage(embeddedImage, {
            x: 0,
            y: 0,
            width: embeddedImage.width,
            height: embeddedImage.height,
        });
    }

    const pdfBytes = await pdfDoc.save();

    const outputFile = new File(
        Paths.cache,
        `imagenes_${Date.now()}.pdf`
    );

    outputFile.create({
        overwrite: true,
        intermediates: true,
    });

    await outputFile.write(pdfBytes);

    return {
        uri: outputFile.uri,
        name: "imagenes.pdf",
        mimeType: "application/pdf",
    };
};

const CandidateService = {
    createProfile: async (payload: {
        files: SelectedFile[];
    }) => {
        console.log("CandidateService");

        const files = payload.files;

        if (!files || files.length === 0) {
            throw new Error("Debe existir al menos un PDF o una imagen.");
        }

        const pdfs = files.filter(
            (file) => file.mimeType === "application/pdf"
        );

        const images = files.filter((file) =>
            file.mimeType?.startsWith("image/")
        );

        const formData = new FormData();

        if (pdfs.length > 0) {
            formData.append("files", {
                uri: pdfs[0].uri,
                name: "curriculum.pdf",
                type: "application/pdf",
            } as any);
        }

        if (images.length > 0) {
            const imagesPdf = await createPdfFromImages(images);

            formData.append("files", {
                uri: imagesPdf.uri,
                name: "imagenes.pdf",
                type: "application/pdf",
            } as any);
        }

        const response = await apiIa.post(
            "api/ia/generate-candidate-from-documents",
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            }
        );

        return response.data;
    },
    /**
       * Crear un nuevo candidato
       * @param payload - Datos del candidato
       * @returns Promesa con el candidato creado
       */
    createCandidate: async (payload: CandidateRequest): Promise<CandidateResponse> => {
        try {
            console.log('📤 Enviando candidato:', JSON.stringify(payload, null, 2));

            const response = await apiIa.post('/api/candidate', payload);

            console.log('✅ Candidato creado:', response.data);
            return response.data;
        } catch (error: any) {
            console.error('❌ Error creando candidato:', error.response?.data || error.message);
            throw error;
        }
    }, getCandidateProfile: async () => {
        try {

            const response = await apiIa.get('api/candidate');
            console.log('✅ Candidato obtenido:', response.data);
            return response.data;
        } catch (error: any) {
            console.log('❌ Error creando candidato:', error.response?.data || error.message);
            throw error;
        }
    }
};

export default CandidateService;