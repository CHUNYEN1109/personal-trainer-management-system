"use client";

import { FormEvent, useEffect, useState } from "react";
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
  StatusPlate,
} from "@/components/ui";
import {
  addTrainerClient,
  ClientPackage,
  deactivateTrainerClient,
  getTrainerClientPackages,
  getTrainerClients,
  reactivateTrainerClient,
  TrainerClient,
} from "@/lib/api/api";
import { clientTone, formatDate } from "@/lib/status";

export default function TrainerClientsPage() {
  const [clients, setClients] = useState<TrainerClient[]>([]);
  const [clientId, setClientId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deactivatingClientId, setDeactivatingClientId] = useState<
    number | null
  >(null);
  const [reactivatingClientId, setReactivatingClientId] = useState<
    number | null
  >(null);
  const [expandedPackageClientId, setExpandedPackageClientId] = useState<
    number | null
  >(null);
  const [loadingPackageClientId, setLoadingPackageClientId] = useState<
    number | null
  >(null);
  const [packagesByClientId, setPackagesByClientId] = useState<
    Record<number, ClientPackage[]>
  >({});
  const [packageError, setPackageError] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  function getToken(): string | null {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage.getItem("authToken");
  }

  async function loadClients() {
    try {
      const token = getToken();

      if (!token) {
        setError("Sign in as a trainer to view clients.");
        return;
      }

      const data = await getTrainerClients(token);
      setClients(data);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Couldn't load your clients. Refresh to try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function loadInitialClients() {
      try {
        const token = getToken();

        if (!token) {
          if (isMounted) {
            setError("Sign in as a trainer to view clients.");
          }
          return;
        }

        const data = await getTrainerClients(token);

        if (isMounted) {
          setClients(data);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error ? error.message : "Couldn't load your clients. Refresh to try again.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadInitialClients();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleAddClient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const token = getToken();

      if (!token) {
        setError("Sign in as a trainer to add clients.");
        return;
      }

      const parsedClientId = Number(clientId);

      if (!parsedClientId || parsedClientId <= 0) {
        setError("Enter the client's ID number. They can find it on their account.");
        return;
      }

      await addTrainerClient(token, {
        clientId: parsedClientId,
      });

      setClientId("");
      setSuccessMessage("Client added.");

      await loadClients();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Couldn't add that client. Check the ID belongs to a client account.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeactivateClient(trainerClientId: number) {
    setError("");
    setSuccessMessage("");
    setDeactivatingClientId(trainerClientId);

    try {
      const token = getToken();

      if (!token) {
        setError("Sign in as a trainer to deactivate clients.");
        return;
      }

      await deactivateTrainerClient(token, trainerClientId);

      setSuccessMessage("Client paused.");

      await loadClients();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Couldn't pause that client. Refresh and try again.",
      );
    } finally {
      setDeactivatingClientId(null);
    }
  }

  async function handleReactivateClient(trainerClientId: number) {
    setError("");
    setSuccessMessage("");
    setReactivatingClientId(trainerClientId);

    try {
      const token = getToken();

      if (!token) {
        setError("Sign in as a trainer to reactivate clients.");
        return;
      }

      await reactivateTrainerClient(token, trainerClientId);

      setSuccessMessage("Client reactivated.");

      await loadClients();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Couldn't reactivate that client. Refresh and try again.",
      );
    } finally {
      setReactivatingClientId(null);
    }
  }

  async function handleTogglePackages(trainerClientId: number) {
    setPackageError("");

    if (expandedPackageClientId === trainerClientId) {
      setExpandedPackageClientId(null);
      return;
    }

    setExpandedPackageClientId(trainerClientId);

    if (packagesByClientId[trainerClientId]) {
      return;
    }

    setLoadingPackageClientId(trainerClientId);

    try {
      const token = getToken();

      if (!token) {
        setPackageError("Sign in as a trainer to view packages.");
        return;
      }

      const data = await getTrainerClientPackages(token, trainerClientId);

      setPackagesByClientId((currentPackages) => ({
        ...currentPackages,
        [trainerClientId]: data,
      }));
    } catch (error) {
      setPackageError(
        error instanceof Error
          ? error.message
          : "Couldn't load this client's packages.",
      );
    } finally {
      setLoadingPackageClientId(null);
    }
  }

  if (isLoading) {
    return <PageStatus message="Loading your clients…" />;
  }

  const activeCount = clients.filter((client) => client.status === "ACTIVE").length;

  return (
    <div>
      <PageHeader
        title="Clients"
        description={`${activeCount} active of ${clients.length}. Pausing a client keeps their history but takes them off your active list.`}
      />

      <div className="mb-6 space-y-3">
        <FormMessage message={successMessage} variant="success" />
        <FormMessage message={error} variant="error" />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
        <Panel>
          <PanelHeader title="Your clients" />
          {clients.length === 0 ? (
            <EmptyState
              title="No clients yet"
              description="Add a client with their ID to start selling packages and logging progress."
            />
          ) : (
            <ul className="divide-y divide-steel">
              {clients.map((client) => {
                const isActive = client.status === "ACTIVE";
                const isDeactivating = deactivatingClientId === client.id;
                const isReactivating = reactivatingClientId === client.id;
                const isExpanded = expandedPackageClientId === client.id;
                const isLoadingPackages = loadingPackageClientId === client.id;
                const clientPackages = packagesByClientId[client.id] || [];
                const panelId = `client-packages-${client.id}`;

                return (
                  <li key={client.id} className="px-5 py-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2">
                          <span className="text-[17px] font-semibold">{client.clientUsername}</span>
                          {!isActive && (
                            <StatusPlate tone={clientTone(client.status)}>Paused</StatusPlate>
                          )}
                        </p>
                        <p className="truncate text-[13px] text-ink-soft">
                          {client.clientEmail}, client ID {client.clientId}, added {formatDate(client.createdAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          aria-expanded={isExpanded}
                          aria-controls={panelId}
                          onClick={() => void handleTogglePackages(client.id)}
                          disabled={isLoadingPackages}
                        >
                          {isLoadingPackages ? "Loading…" : isExpanded ? "Hide packages" : "Packages"}
                        </Button>
                        {isActive ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => void handleDeactivateClient(client.id)}
                            disabled={isDeactivating}
                          >
                            {isDeactivating ? "Pausing…" : "Pause"}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => void handleReactivateClient(client.id)}
                            disabled={isReactivating}
                          >
                            {isReactivating ? "Reactivating…" : "Reactivate"}
                          </Button>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div id={panelId} className="mt-4 rounded-[var(--radius-panel)] bg-floor/60 p-4">
                        {packageError ? (
                          <FormMessage variant="error" message={packageError} />
                        ) : isLoadingPackages ? (
                          <p className="text-[14px] text-ink-soft">Loading packages…</p>
                        ) : clientPackages.length === 0 ? (
                          <p className="text-[14px] text-ink-soft">
                            No packages yet. Add one from the Packages page.
                          </p>
                        ) : (
                          <ul className="space-y-3">
                            {clientPackages.map((clientPackage) => (
                              <li key={clientPackage.id} className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                  <p className="text-[14px] font-semibold">
                                    {clientPackage.totalSessions}-session package
                                  </p>
                                  <p className="text-[13px] text-ink-soft">
                                    Started {formatDate(clientPackage.createdAt)}, {clientPackage.remainingSessions} left
                                  </p>
                                </div>
                                <PlateBar
                                  className="max-w-40"
                                  size="sm"
                                  total={clientPackage.totalSessions}
                                  remaining={clientPackage.remainingSessions}
                                />
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHeader title="Add a client" description="Ask your client for the ID on their account." />
          <form onSubmit={handleAddClient} className="space-y-4 p-5">
            <Input
              id="clientId"
              type="number"
              min="1"
              inputMode="numeric"
              label="Client ID"
              value={clientId}
              onChange={(event) => setClientId(event.target.value)}
              placeholder="e.g. 12"
            />
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? "Adding…" : "Add client"}
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
