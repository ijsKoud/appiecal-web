import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = { title: "hello" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" className={geist.variable}>
			<body className="mx-auto max-w-2xl p-6">{children}</body>
		</html>
	);
}
