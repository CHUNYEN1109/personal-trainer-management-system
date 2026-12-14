import { RoleNav, type NavItem } from "@/components/nav/RoleNav";

const clientNav: NavItem[] = [
  { href: "/client/dashboard", label: "Overview" },
  { href: "/client/bookings", label: "Book a session" },
  { href: "/client/packages", label: "Packages" },
  { href: "/client/progress", label: "Progress" },
  { href: "/client/trophies", label: "Trophies" },
];

export default function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <RoleNav homeHref="/client/dashboard" roleLabel="Client" items={clientNav} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
        {children}
      </main>
    </div>
  );
}
