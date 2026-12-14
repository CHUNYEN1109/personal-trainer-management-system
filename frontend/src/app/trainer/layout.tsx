import { RoleNav, type NavItem } from "@/components/nav/RoleNav";

const trainerNav: NavItem[] = [
  { href: "/trainer/dashboard", label: "Today" },
  { href: "/trainer/bookings", label: "Bookings" },
  { href: "/trainer/slots", label: "Slots" },
  { href: "/trainer/clients", label: "Clients" },
  { href: "/trainer/packages", label: "Packages" },
  { href: "/trainer/progress", label: "Progress" },
];

export default function TrainerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <RoleNav homeHref="/trainer/dashboard" roleLabel="Trainer" items={trainerNav} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
        {children}
      </main>
    </div>
  );
}
