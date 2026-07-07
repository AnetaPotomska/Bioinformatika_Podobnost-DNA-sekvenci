import styles from "@/styles/Home.module.css";
import Head from "next/head";
import Main from "@/components/Main";
import Footer from "@/components/Footer";
import React from "react";
import { Toaster } from "react-hot-toast";

export default function Home() {
  return (
    <div>
      <Head>
        <title>DNA alignment</title>
        <meta
          name="description"
          content="DNA alignment project for NI-VMM by Aneta Potomska"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" />
      </Head>
      <div className={styles["page"]}>
        <main className={styles["main"]}>
          <Main />
        </main>
        <footer className={styles["footer"]}>
          <Footer />
        </footer>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}
