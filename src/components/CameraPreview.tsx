import { useTranslation } from "mo-sdk";


export function CameraPreview() {
    const { t } = useTranslation("interaction-lab-camera-playback")
    return(
        <div
            style={{
                padding: "16px",
                border: "1px solid #ccc",
                borderRadius: "4px",
                whiteSpace: "pre-wrap",
                background: "#fafafa",
                fontSize: "1.1rem",
                color: "#333",
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px'
            }}
        >
            <div style={{ fontSize: '24px' }}></div>
            {t("preview_text")}
        </div>
    ); 
}