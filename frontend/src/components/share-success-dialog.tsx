import { useState } from "react";
import "../styles/ShareSuccessDialog.css";

interface ShareSuccessDialogProps {
  isOpen: boolean;
  onClose: () => void;
  shortCode: string;
  title: string;
}

export default function ShareSuccessDialog({
  isOpen,
  onClose,
  shortCode,
  title,
}: ShareSuccessDialogProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="header">
          <div className="icon">✅</div>
          <h2 className="title">Upload thành công!</h2>
        </div>

        <div className="content">
          <p className="message">
            Bài giảng <strong>{title}</strong> đã được tải lên
          </p>

          <div className="codeSection">
            <label className="label">Mã chia sẻ</label>
            <div className="codeBox">
              <span className="code">{shortCode}</span>
            </div>
          </div>

          <div className="actions">
            <button
              className="copyButton"
              onClick={handleCopy}
            >
              {copied ? "✓ Đã sao chép" : "📋 Sao chép mã"}
            </button>
            <button className="closeButton" onClick={onClose}>
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}