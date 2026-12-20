import SettingsClient from './SettingsClient';

export default function SettingsPage() {
    const cloudEnabled = process.env.ENABLE_CLOUD_NARRATION === 'true' && Boolean(process.env.GEMINI_API_KEY);
    return <SettingsClient cloudEnabled={cloudEnabled} />;
}
