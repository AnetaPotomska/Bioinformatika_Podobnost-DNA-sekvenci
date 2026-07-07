import React, { useEffect, useRef } from "react";
import sharedStyles from "@/styles/Shared.module.css";
import styles from "@/styles/Modal.module.css";

interface ModalProps {
  children: React.ReactNode;
  title?: string;
  onClose: () => void;
}

export function Modal({ children, title, onClose }: ModalProps) {
  const modalRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    setTimeout(() => {
      document.addEventListener("click", handleClickOutside);
    }, 0);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [modalRef, onClose]);

  return (
    <>
      <div className="modal-backdrop fade show"></div>
      <div className="modal fade show modal-xl d-block" tabIndex={-1}>
        <div className="modal-dialog">
          <div className="modal-content rounded-3" ref={modalRef}>
            <div className={`modal-header ${sharedStyles["label-icon"]}`}>
              <h2 className="modal-title">{title}</h2>
              <button
                type="button"
                className="navbar-toggler"
                onClick={() => onClose()}
                aria-label="Close"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div className={`modal-body ${styles["modal-body"]}`}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
