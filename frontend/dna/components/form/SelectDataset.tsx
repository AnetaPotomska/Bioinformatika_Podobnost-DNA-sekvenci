import React, { useEffect, useState } from "react";
import config from "@/config";
import { toast } from "react-hot-toast";
import { Modal } from "@/components/modal/Modal";
import styles from "@/styles/Form.module.css";
import stylesShared from "@/styles/Shared.module.css";
import { DatasetResponse } from "@/types/Types";
import Spinner from "@/components/spinner/Spinner";

type SelectDatasetProps = {
  id: string;
  datasetName: string;
  setDatasetName: (datasetName: string) => void;
  errorMessage: string | undefined;
};

const SelectDataset = ({
  id,
  datasetName,
  setDatasetName,
  errorMessage,
}: SelectDatasetProps) => {
  const [datasets, setDatasets] = useState<DatasetResponse[]>([]);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedDataset, setSelectedDataset] =
    useState<DatasetResponse | null>(null);
  const [dataSetIsLoading, setDataSetIsLoading] = useState<boolean>(true);

  useEffect(() => {
    setDataSetIsLoading(true);
    fetch(`${config.API_BASE_URL}/dataset`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Internal error");
        }
        return response.json();
      })
      .then((data: DatasetResponse[]) => {
        setDatasets(data);
      })
      .catch((error) => {
        toast.error(`Failed to fetch datasets: ${error.message}`);
      })
      .finally(() => setDataSetIsLoading(false));
  }, []);

  const handleDetailsIconClick = (dataset: DatasetResponse) => {
    setSelectedDataset(dataset);
    setShowModal(true);
  };

  return (
    <div>
      <label htmlFor="select">Select dataset:</label>
      <div className={stylesShared["label-icon"]}>
        <select
          id={id}
          value={datasetName}
          onChange={(e) => {
            setDatasetName(e.target.value);
          }}
          className={`form-select ${styles["custom-input"]}`}
        >
          <option value="" disabled>
            Select a dataset
          </option>
          {datasets.map((dataset, index) => (
            <option key={index} value={dataset.name}>
              {dataset.name}
            </option>
          ))}
        </select>
        {dataSetIsLoading && <Spinner isLoading={dataSetIsLoading} />}
        <button
          type="button"
          className="navbar-toggler"
          onClick={() => {
            if (datasetName) {
              const dataset = datasets.find((d) => d.name === datasetName);
              if (dataset) {
                handleDetailsIconClick(dataset);
              }
            }
          }}
        >
          <i
            className={
              datasetName ? "fa-solid fa-eye" : "fa-solid fa-eye-slash"
            }
          ></i>
        </button>
      </div>
      {errorMessage && <div className={styles["error-message"]}>{errorMessage}</div>}
      {showModal && selectedDataset && (
        <Modal title="Dataset detail" onClose={() => setShowModal(false)}>
          <div>
            <h3>{selectedDataset.name}</h3>
            <span className="pre-line">{selectedDataset.content}</span>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SelectDataset;
