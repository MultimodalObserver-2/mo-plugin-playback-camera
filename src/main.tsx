import { PlaybackPlugin, type PluginViewProps} from "mo-sdk";
import { CameraView } from "./components/CameraView";
import { CameraPreview } from "./components/CameraPreview";


export default class CameraPlayback extends PlaybackPlugin {
    getView(props: PluginViewProps) {
        return <CameraView {...props} />;
    }

    getPreview() {
        return <CameraPreview />;
    }

    validExtensions() {
        return ["mp4", "avi", "mov", "mkv", "webm", "m4v"];
    }

    validateCaptureDescriptor( descriptor: Record<string, unknown> | null ): boolean {
        if (!descriptor) return true;

        try {
            const creators = descriptor.creators as string[] | undefined;
            return creators?.some(creator =>
                creator.includes("camera") ||
                creator.includes("webcam") ||
                creator.includes("WebcamRecorder") ||
                creator.includes("webcamcaptureplugin") ||
                creator.includes("interaction-lab.webcam-recorder")
            )  ?? false;
        } catch {
            return false;
        }
    }
}
