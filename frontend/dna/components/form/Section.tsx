import React from "react";
import sharedStyles from "@/styles/Shared.module.css";

interface SectionProps {
  children: React.ReactNode;
  title?: string;
  line?: boolean;
}

const Section = ({ children, title, line = true }: SectionProps) => {
  return (
    <section className={sharedStyles["section"]}>
      <h3>{title}</h3>
      {children}
      {line && <hr />}
    </section>
  );
};

export default Section;
