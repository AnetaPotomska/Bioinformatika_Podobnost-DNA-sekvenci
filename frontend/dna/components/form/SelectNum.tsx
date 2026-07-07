import React, { useEffect, useState } from "react";
import styles from "@/styles/Form.module.css";

type SelectMaxNumOfDataProps = {
  id: string;
  data: number;
  setData: (data: number) => void;
  message: string;
  errorMessage: string | undefined;
};

const SelectNum = ({
  id,
  data,
  setData,
  message,
  errorMessage,
}: SelectMaxNumOfDataProps) => {
  const [ref, setRef] = useState<string>(data.toString());
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target.value;
    if (/^-?\d*$/.test(input)) {
      setRef(input);
      const value = parseInt(input, 10);
      if (!isNaN(value)) {
        setRef(event.target.value);
        setData(value);
      } else if (input === "") {
        setData(data);
      }
    }
  };

  return (
    <>
      <div className="form-group">
        <label htmlFor={id}>{message}</label>
        <input
          id={id}
          type="text"
          value={ref}
          onChange={handleChange}
          className={`form-control ${styles["custom-input"]}`}
        />
      </div>
      {errorMessage && <div className={styles["error-message"]}>{errorMessage}</div>}
    </>
  );
};

export default SelectNum;
