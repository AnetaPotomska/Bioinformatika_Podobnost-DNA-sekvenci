import React from "react";
import styles from "@/styles/Output.module.css";
import sharedStyles from "@/styles/Shared.module.css";
import Spinner from "@/components/spinner/Spinner";
import { CalculateResponse } from "@/types/Types";
import Section from "@/components/form/Section";
import Statistic from "@/components/output/Statistic";
import Alignment from "@/components/output/Alignment";
import DownloadOutput from "@/components/output/DownloadOutput";

type MainOutputProps = {
  isLoading: boolean;
  calculationResult?: CalculateResponse;
};

const MainOutput = ({ isLoading, calculationResult }: MainOutputProps) => {
  return (
    <div>
      <div className={sharedStyles["label-icon"]}>
        <h2>Output</h2>
        <div className={sharedStyles["label-icon"]}>
          <Spinner isLoading={isLoading} />
          <DownloadOutput calculationResult={calculationResult} />
        </div>
      </div>
      {calculationResult && (
        <div>
          <Section title="Statistics">
            <Statistic label="Calculation total duration [ms]:">
              <div className={styles["pill"]}>
                {calculationResult.executionTime.toFixed(3)}
              </div>
            </Statistic>
            <Statistic label="Query sequence:">
              <span className={styles["sequence"]}>
                {calculationResult.querySequence}
              </span>
            </Statistic>
          </Section>
          <Section title="Results" line={false}>
            {calculationResult.results.map((result, index) => {
              return (
                <div key={`result-${index}`}>
                  <Statistic label="Target sequence:">
                    <span className={styles["sequence"]}>
                      {result.targetSequence}
                    </span>
                  </Statistic>
                  <Statistic label="Score:">
                    <span className={styles["pill"]}>
                      {" "}
                      {result.alignment.score}
                    </span>
                  </Statistic>
                  <Alignment
                    query={result.alignment.query}
                    target={result.alignment.target}
                    mismatchIndexes={result.alignment.mismatchIndexes}
                  />
                  {index < calculationResult.results.length - 1 && (
                    <hr className={styles["doted-hr"]} />
                  )}
                </div>
              );
            })}
          </Section>
        </div>
      )}
    </div>
  );
};

export default MainOutput;
