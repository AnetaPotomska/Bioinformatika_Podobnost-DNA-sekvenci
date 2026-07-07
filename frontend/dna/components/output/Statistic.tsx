import React from "react";
import styles from "@/styles/Output.module.css";

interface StatisticProps {
  children: React.ReactNode;
  label: string;
}

const Statistic = ({ children, label }: StatisticProps) => {
  return (
    <div className={styles["label-statistic"]}>
      <p>{label}</p>
      {children}
    </div>
  );
};

export default Statistic;
