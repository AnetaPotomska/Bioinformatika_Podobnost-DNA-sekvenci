import React from "react";
import styles from "@/styles/Shared.module.css";

type SpinnerProps = {
  isLoading: boolean;
};

const Spinner = ({ isLoading }: SpinnerProps) => {
  return (
    <div>
      {isLoading && (
        <div
          className={`spinner-border spinner-border-sm ${styles["spinner-color"]}`}
          role="status"
        >
          <span className="sr-only">Loading...</span>
        </div>
      )}
    </div>
  );
};

export default Spinner;
