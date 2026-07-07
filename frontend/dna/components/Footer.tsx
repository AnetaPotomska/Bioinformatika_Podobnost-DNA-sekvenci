import React from "react";
import Link from "next/link";

function Footer() {
  return (
    <>
      <span>This page was created as part of a project for NI-VMM</span>
      <Link href="https://gitlab.fit.cvut.cz/potomane/vmm">
        <i className="fab fa-gitlab"></i>
      </Link>
    </>
  );
}

export default Footer;
