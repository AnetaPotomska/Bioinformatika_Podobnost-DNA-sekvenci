import React, { ChangeEvent } from "react";
import { toast } from "react-hot-toast";
import styles from "@/styles/Form.module.css";

type FileUploadProps = {
  setFileName: (fileName: string) => void;
  setSequence: (sequence: string) => void;
};

const FileUpload = ({ setFileName, setSequence }: FileUploadProps) => {
  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const fileExtension = file.name.split(".").pop()?.toLowerCase();

      if (fileExtension === "txt" || fileExtension === "ffn") {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = (e.target?.result as string).trim();
          setSequence(content);
          setFileName(file.name);
        };
        reader.onerror = () => {
          toast.error("Error reading the file. Please try again.");
        };
        reader.readAsText(file);
      } else {
        toast.error("Invalid file type. Please upload a .txt or .ffn file.");
      }
    }
  };

  return (
    <div>
      <label htmlFor="file-upload">Select DNA file:</label>
      <div className="form-group">
        <label
          htmlFor="file-upload"
          className={`${styles["secondary-btn"]} ${styles["small-btn"]}`}
        >
          Upload file [.txt, .ffn]
          <input
            id="file-upload"
            type="file"
            accept=".txt,.ffn"
            onChange={handleFileUpload}
            className={`form-control ${styles.fileInput}`}
          />
        </label>
      </div>
    </div>
  );
};

export default FileUpload;
