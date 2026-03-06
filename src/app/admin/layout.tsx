import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Timon Admin",
  description: "Timon admin panel",
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {children}
    </div>
  );
}
