"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  ClientPackage,
  createTrainerPackage,
  getTrainerClients,
  getTrainerPackages,
  TrainerClient,
} from "@/lib/api/api";

import {
  Button,
  EmptyState,
  FormMessage,
  Input,
  PageHeader,
  PageStatus,
  Panel,
  PanelHeader,
  PlateBar,
  Select,
  buttonClasses,
} from "@/components/ui";
import { formatDate } from "@/lib/status";

const presets = [5, 10, 20];

export default function TrainerPackagesPage() {
  const [packages, setPackages] = useState<ClientPackage[]>([]);
  const [clients, setClients] = useState<TrainerClient[]>([]);
  const [clientId, setClientId] = useState("");
  const [totalSessions, setTotalSessions] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const activeClients = clients.filter((client) => client.status === "ACTIVE");

  function getToken(): string | null {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage.getItem("authToken");
  }

  async function loadPackages() {
    try {
      const token = getToken();

      if (!token) {
        setError("Sign in as a trainer to view packages.");
        return;
      }

      const data = await getTrainerPackages(token);
      setPackages(data);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Couldn't load packages. Refresh to try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadInitialData() {
      try {
        const token = getToken();

        if (!token) {
          if (isMounted) {
            setError("Sign in as a trainer to view packages.");
          }
          return;
        }

        const [packageData, clientData] = await Promise.all([
          getTrainerPackages(token),
          getTrainerClients(token),
        ]);

        if (isMounted) {
          setPackages(packageData);
          setClients(clientData);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error
              ? error.message
              : "Couldn't load packages. Refresh to try again.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadInitialData();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleCreatePackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const token = getToken();

      if (!token) {
        setError("Sign in as a trainer to create packages.");
        return;
      }

      const parsedClientId = Number(clientId);
      const parsedTotalSessions = Number(totalSessions);

      if (!parsedClientId || parsedClientId <= 0) {
        setError("Choose a client for this package.");
        return;
      }

      if (!parsedTotalSessions || parsedTotalSessions <= 0) {
        setError("Enter how many sessions the package includes, e.g. 10.");
        return;
      }

      await createTrainerPackage(token, {
        clientId: parsedClientId,
        totalSessions: parsedTotalSessions,
      });

      setClientId("");
      setTotalSessions("");
      setSuccessMessage("Package added.");

      await loadPackages();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Couldn't add that package. Refresh and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <PageStatus message="Loading packages…" />;
  }

  const sortedPackages = [...packages].sort(
    (first, second) => first.remainingSessions - second.remainingSessions,
  );

  return (
    <div>
      <PageHeader
        title="Packages"
        description="Blocks of sessions your clients have bought. Packages that are running low come first."
      />

      <div className="mb-6 space-y-3">
        <FormMessage message={successMessage} variant="success" />
        <FormMessage message={error} variant="error" />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
        <Panel>
          <PanelHeader title={`All packages (${packages.length})`} />
          {sortedPackages.length === 0 ? (
            <EmptyState
              title="No packages yet"
              description="Add a package when a client buys a block of sessions."
            />
          ) : (
            <ul className="divide-y divide-steel">
              {sortedPackages.map((clientPackage) => (
                <li
                  key={clientPackage.id}
                  className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_auto] sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{clientPackage.clientEmail}</p>
                    <p className="text-[13px] text-ink-soft">
                      {clientPackage.totalSessions}-session package, started{" "}
                      {formatDate(clientPackage.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-40">
                      <PlateBar
                        size="sm"
                        total={clientPackage.totalSessions}
                        remaining={clientPackage.remainingSessions}
                      />
                    </div>
                    <p className="w-16 text-right">
                      <span className="numerals text-[22px]">{clientPackage.remainingSessions}</span>
                      <span className="text-[13px] text-ink-soft"> left</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHeader title="Add a package" />
          {activeClients.length === 0 ? (
            <EmptyState
              title="No active clients"
              description="Add a client first, then you can sell them a package."
              action={
                <Link href="/trainer/clients" className={buttonClasses("secondary", "sm")}>
                  Go to clients
                </Link>
              }
            />
          ) : (
            <form onSubmit={handleCreatePackage} className="space-y-4 p-5">
              <Select
                id="clientId"
                label="Client"
                value={clientId}
                onChange={(event) => setClientId(event.target.value)}
              >
                <option value="">Choose a client</option>
                {activeClients.map((client) => (
                  <option key={client.id} value={client.clientId}>
                    {client.clientUsername} ({client.clientEmail})
                  </option>
                ))}
              </Select>

              <div>
                <Input
                  id="totalSessions"
                  type="number"
                  min="1"
                  inputMode="numeric"
                  label="Sessions"
                  value={totalSessions}
                  onChange={(event) => setTotalSessions(event.target.value)}
                  placeholder="e.g. 10"
                />
                <div className="mt-2 flex gap-2" role="group" aria-label="Common package sizes">
                  {presets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTotalSessions(String(preset))}
                      aria-pressed={totalSessions === String(preset)}
                      className="numerals rounded-full border border-steel px-3 py-0.5 text-[15px] hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-chalk"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? "Adding…" : "Add package"}
              </Button>
            </form>
          )}
        </Panel>
      </div>
    </div>
  );
}
