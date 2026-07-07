import React, { useEffect, useState } from "react";
import styles from "@/styles/Output.module.css";

interface AlignmentProps {
  query: string;
  target: string;
  mismatchIndexes: number[];
}

const Alignment = ({ query, target, mismatchIndexes }: AlignmentProps) => {
  const [lineLength, setLineLength] = useState(50);
  const calculateLineLength = () => {
    const width = window.innerWidth;
    if (width < 576) {
      setLineLength(10);
    } else if (width >= 576 && width < 992) {
      setLineLength(20);
    } else if (width >= 992 && width < 1200) {
      setLineLength(30);
    } else if (width >= 1200 && width < 1800) {
      setLineLength(40);
    } else if (width >= 1800 && width < 2200) {
      setLineLength(50);
    } else if (width >= 2200 && width < 2500) {
      setLineLength(60);
    } else {
      setLineLength(70);
    }
  };

  useEffect(() => {
    calculateLineLength();
    window.addEventListener("resize", calculateLineLength);
    return () => window.removeEventListener("resize", calculateLineLength);
  }, []);

  const splitIntoChunks = (sequence: string, chunkSize: number): string[] => {
    const chunks = [];
    for (let i = 0; i < sequence.length; i += chunkSize) {
      chunks.push(sequence.slice(i, i + chunkSize));
    }
    return chunks;
  };

  const queryChunks = splitIntoChunks(query, lineLength);
  const targetChunks = splitIntoChunks(target, lineLength);
  const hasMultipleChunks = queryChunks.length > 1;

  const getBaseClass = (
    index: number,
    queryChar: string,
    targetChar: string,
  ): string => {
    if (queryChar === "-" || targetChar === "-") {
      return styles["gap"];
    }
    if (mismatchIndexes.includes(index)) {
      return styles["mismatch"];
    }
    return styles["match"];
  };

  return (
    <div className={styles["alignment"]}>
      {queryChunks.map((queryChunk, chunkIndex) => (
        <React.Fragment key={`chunk-${chunkIndex}`}>
          {hasMultipleChunks && (
            <>
              <p>(chunk: {chunkIndex + 1})</p>
            </>
          )}
          <div className={styles["label-statistic"]}>
            <p>Query aligned:</p>
            <div className={styles["sequence"]}>
              {queryChunk.split("").map((char, charIndex) => {
                const absoluteIndex = chunkIndex * lineLength + charIndex;
                return (
                  <span
                    key={`query-${absoluteIndex}`}
                    className={getBaseClass(
                      absoluteIndex,
                      char,
                      target[absoluteIndex],
                    )}
                  >
                    {char}
                  </span>
                );
              })}
            </div>
          </div>

          <div className={styles["label-statistic"]}>
            <p>Target aligned:</p>
            <div className={styles["sequence"]}>
              {targetChunks[chunkIndex].split("").map((char, charIndex) => {
                const absoluteIndex = chunkIndex * lineLength + charIndex;
                return (
                  <span
                    key={`target-${absoluteIndex}`}
                    className={getBaseClass(
                      absoluteIndex,
                      query[absoluteIndex],
                      char,
                    )}
                  >
                    {char}
                  </span>
                );
              })}
            </div>
          </div>
          {chunkIndex < queryChunks.length - 1 && (
            <hr className={styles["dashed-hr"]} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default Alignment;
