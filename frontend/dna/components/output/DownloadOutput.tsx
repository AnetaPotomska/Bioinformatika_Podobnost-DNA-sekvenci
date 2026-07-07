import React from "react";
import { CalculateResponse } from "@/types/Types";

interface DownloadOutputProps {
  calculationResult?: CalculateResponse;
}

const DownloadOutput = ({ calculationResult }: DownloadOutputProps) => {
  const handleDownload = () => {
    if (!calculationResult) return;

    const data = JSON.stringify(calculationResult, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "calculation_result.json";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {calculationResult && (
        <button
          type="button"
          className="navbar-toggler"
          onClick={handleDownload}
        >
          <i className="fa-solid fa-download"></i>
        </button>
      )}
    </div>
  );
};

export default DownloadOutput;
