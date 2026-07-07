import React, { useState } from "react";
import Form from "@/components/form/Form";
import MainOutput from "@/components/output/MainOutput";
import styles from "@/styles/Main.module.css";
import { CalculateResponse } from "@/types/Types";

const Main = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [calculationResult, setCalculationResult] =
    useState<CalculateResponse>();

  return (
    <div className={styles["content"]}>
      <h1>SIMILARITY OF DNA SEQUENCES</h1>
      <div className={styles["grid"]}>
        <div className={styles["form"]}>
          <Form
            setIsLoading={setIsLoading}
            setCalculationResult={setCalculationResult}
          />
        </div>
        <div className={styles["separator"]}></div>
        <div className={styles["output"]}>
          <MainOutput
            isLoading={isLoading}
            calculationResult={calculationResult}
          />
        </div>
      </div>
    </div>
  );
};

export default Main;
