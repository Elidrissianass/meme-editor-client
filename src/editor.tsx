import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import type Konva from "konva";
import { ApiError } from "@/api/client";
import { uploadMeme } from "@/api/memes";
import { MemeCanvas } from "@/components/MemeCanvas";
import { LayerPanel } from "@/components/LayerPanel";
import { useMemeExport } from "@/hooks/useMemeExport";
import { getValidToken } from "@/store/sessionStore";

export default function EditorPage() {
  const navigate = useNavigate();
  const stageRef = useRef<Konva.Stage>(null);
  const { download, share, renderFile } = useMemeExport(stageRef);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const goToLogin = () => navigate("/login", { state: { from: "/editor" } });

  async function save() {
    if (!getValidToken()) return goToLogin();
    setSaving(true);
    setSaveError(null);
    try {
      const file = await renderFile();
      if (!file) return;
      const meme = await uploadMeme(file);
      navigate(`/meme/${meme.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return goToLogin();
      setSaveError(
        err instanceof ApiError ? err.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex gap-6 p-6">
      <MemeCanvas ref={stageRef} />
      <LayerPanel
        onDownload={download}
        onShare={share}
        onSave={save}
        saving={saving}
        saveError={saveError}
      />
    </div>
  );
}
