import React, { ChangeEvent, useEffect, useState } from "react";
import styles from "@/styles/Form.module.css";
import sharedStyles from "@/styles/Shared.module.css";

type SeqTextAreaProps = {
  id: string;
  fileName: string;
  setFileName: (fileName: string) => void;
  sequence: string;
  setSequence: (sequence: string) => void;
  errorMessage: string | undefined;
};

const SeqTextArea = ({
  id,
  fileName,
  setFileName,
  sequence,
  setSequence,
  errorMessage,
}: SeqTextAreaProps) => {
  const handleTextChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setSequence(event.target.value);
    setFileName("");
  };

  const clearAll = () => {
    setFileName("");
    setSequence("");
  };

  return (
    <>
      <div className="form-group" key={id}>
        <div className={sharedStyles["label-icon"]}>
          <label htmlFor="seqTextArea">
            {fileName
              ? `File named ${fileName} uploaded:`
              : "Or write it yourself:"}
          </label>
          {sequence && <i onClick={clearAll} className="fa-solid fa-xmark"></i>}
        </div>
        <textarea
          id="seqTextArea"
          value={sequence}
          onChange={handleTextChange}
          rows={8}
          className={`form-control ${styles["custom-input"]}`}
        />
      </div>
      {errorMessage && <div className={styles["error-message"]}>{errorMessage}</div>}
   </>
  );
};

export default SeqTextArea;
