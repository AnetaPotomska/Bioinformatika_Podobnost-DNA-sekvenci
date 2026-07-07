import React from "react";
import styles from "@/styles/Form.module.css";
import { MethodTypes } from "@/types/Types";

type SelectMethodProps = {
  method: MethodTypes;
  setMethod: (method: MethodTypes) => void;
};

const SelectMethod = ({ method, setMethod }: SelectMethodProps) => {
  return (
    <div>
      <label htmlFor="methodGlobal">Select method:</label>
      <div className={`form-check ${styles["radio-group"]}`}>
        <div className={`form-check-inline ${styles["radio-option"]}`}>
          <label htmlFor="methodGlobal" className="form-check-label">
            Global
          </label>
          <input
            type="radio"
            name="method"
            id="methodGlobal"
            className="form-check-input"
            checked={method === "global"}
            onChange={() => setMethod("global")}
          />
        </div>
        <div className={`form-check-inline ${styles["radio-option"]}`}>
          <label htmlFor="methodLocal" className="form-check-label">
            Local
          </label>
          <input
            type="radio"
            name="method"
            id="methodLocal"
            className="form-check-input"
            checked={method === "local"}
            onChange={() => setMethod("local")}
          />
        </div>
      </div>
    </div>
  );
};

export default SelectMethod;
