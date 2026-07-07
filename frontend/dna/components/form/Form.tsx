import React, { ChangeEvent, FormEvent, useState } from "react";
import styles from "@/styles/Form.module.css";
import FileUpload from "@/components/form/FileUpload";
import SeqTextArea from "@/components/form/SeqTextArea";
import SelectDataset from "@/components/form/SelectDataset";
import SelectMethod from "@/components/form/SelectMethod";
import {
  CalculateRequest,
  CalculateResponse,
  MethodTypes,
} from "@/types/Types";
import SelectNum from "@/components/form/SelectNum";
import { toast } from "react-hot-toast";
import config from "@/config";
import Section from "@/components/form/Section";

type FormProps = {
  setIsLoading: (isLoading: boolean) => void;
  setCalculationResult: (calculationResult: CalculateResponse) => void;
};

const Form = ({ setIsLoading, setCalculationResult }: FormProps) => {
  const [sequence, setSequence] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [method, setMethod] = useState<MethodTypes>("global");
  const [datasetName, setDatasetName] = useState<string>("");
  const [maxNumOfData, setMaxNumOfData] = useState<number>(10);
  const [firstNCharacters, setFirstNCharacters] = useState<number>(7);
  const [maxNeighbors, setMaxNeighbors] = useState<number>(5);
  const [minScoreThreshold, setMinScoreThreshold] = useState<number>(-1);
  const [matchScore, setMatchScore] = useState<number>(1);
  const [mismatchScore, setMismatchScore] = useState<number>(-1);
  const [indelScore, setIndelScore] = useState<number>(-2);
  const [errorMessages, setErrorMessages] = useState<Map<string, string>>(
    new Map(),
  );

  const makeRequest = (): CalculateRequest => {
    return {
      inputSequence: sequence,
      datasetSpecification: {
        datasetName: datasetName,
        maxNumOfData: maxNumOfData,
        firstNCharacters: firstNCharacters,
      },
      algoSpecification: {
        maxNeighbors: maxNeighbors,
        minScoreThreshold: minScoreThreshold,
        matchScore: matchScore,
        mismatchScore: mismatchScore,
        indelScore: indelScore,
      },
    };
  };

  const validateForm = () => {
    const errors = new Map<string, string>();

    if (!sequence) {
      errors.set("sequence", "Please provide a DNA sequence.");
    }

    if (!datasetName) {
      errors.set("datasetName", "Please provide a dataset name.");
    }

    if (maxNumOfData <= 0) {
      errors.set(
        "maxNumOfData",
        "Please provide a positive number for max data.",
      );
    }

    if (firstNCharacters <= 0) {
      errors.set(
        "firstNCharacters",
        "Please provide a positive number for first characters.",
      );
    }

    if (maxNeighbors <= 0) {
      errors.set(
        "maxNeighbors",
        "Please provide a positive number for max neighbors.",
      );
    }

    setErrorMessages(errors);
    return errors.size === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateForm()) {
      return;
    }
    setIsLoading(true);
    try {
      const req: CalculateRequest = makeRequest();
      const sendAddress = `${config.API_BASE_URL}/${method}`;

      const response = await fetch(sendAddress, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(req),
      });

      const result = await response.json();

      if (!response.ok) {
        const errorDetails = result.message;
        toast.error(`Failed to process the request: ${errorDetails}`);
        setIsLoading(false);
        return;
      }

      toast.success("Calculation completed successfully.");
      setCalculationResult(result);
    } catch (error: any) {
      toast.error(`An unknown error occurred: ${error}.`);
    }
    setIsLoading(false);
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <div className={styles["form-content"]}>
          <h2>Input</h2>
          <Section title="Basic information">
            <FileUpload setFileName={setFileName} setSequence={setSequence} />
            <SeqTextArea
              id="sequence"
              fileName={fileName}
              setFileName={setFileName}
              sequence={sequence}
              setSequence={setSequence}
              errorMessage={errorMessages.get("sequence")}
            />
            <SelectMethod method={method} setMethod={setMethod} />
          </Section>
          <Section title="Dataset specifications">
            <SelectDataset
              id="datasetName"
              datasetName={datasetName}
              setDatasetName={setDatasetName}
              errorMessage={errorMessages.get("datasetName")}
            />
            <SelectNum
              id="maxNumOfData"
              data={maxNumOfData}
              setData={setMaxNumOfData}
              message="Select x of max data to be read from dataset:"
              errorMessage={errorMessages.get("maxNumOfData")}
            />
            <SelectNum
              id="firstNCharacters"
              data={firstNCharacters}
              setData={setFirstNCharacters}
              message="Select first x characters from each data from dataset:"
              errorMessage={errorMessages.get("firstNCharacters")}
            />
          </Section>
          <Section title="Calculation specification" line={false}>
            <SelectNum
              id="maxNeighbors"
              data={maxNeighbors}
              setData={setMaxNeighbors}
              message="Select first x closest neighbors:"
              errorMessage={errorMessages.get("maxNeighbors")}
            />
            <SelectNum
              id="minScoreThreshold"
              data={minScoreThreshold}
              setData={setMinScoreThreshold}
              message="Score better than x:"
              errorMessage={errorMessages.get("minScoreThreshold")}
            />
            <SelectNum
              id="matchScore"
              data={matchScore}
              setData={setMatchScore}
              message="Match: The two letters at the current index are the same:"
              errorMessage={errorMessages.get("matchScore")}
            />
            <SelectNum
              id="mismatchScore"
              data={mismatchScore}
              setData={setMismatchScore}
              message="Mismatch: The two letters at the current index are different:"
              errorMessage={errorMessages.get("mismatchScore")}
            />
            <SelectNum
              id="indelScore"
              data={indelScore}
              setData={setIndelScore}
              message="Indel (Insertion or Deletion): The best alignment involves one letter aligning to a gap in the other string:"
              errorMessage={errorMessages.get("indelScore")}
            />
          </Section>
        </div>

        <div className={styles["button-container"]}>
          <button type="submit" className={styles["primary-btn"]}>
            Submit
          </button>
        </div>
      </form>
    </div>
  );
};
export default Form;
