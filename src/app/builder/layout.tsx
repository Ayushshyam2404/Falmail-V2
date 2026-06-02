import type { Metadata } from "next";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Email Builder — Falmail",
};

export default function BuilderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            border: "2px solid black",
            borderRadius: 0,
            fontWeight: 700,
            boxShadow: "4px 4px 0px #000",
          },
        }}
      />
    </>
  );
}
