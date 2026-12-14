"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  ProgressCharts,
  ProgressHistory,
} from "@/components/progress/ProgressCharts";
import {
  Button,
  EmptyState,
  FormMessage,
  Input,
  PageHeader,
  PageStatus,
  Panel,
  PanelHeader,
  Select,
  Textarea,
  buttonClasses,
} from "@/components/ui";
import {
  ProgressRecord,
  TrainerClient,
  createTrainerProgressRecord,
  getTrainerClients,
  getTrainerProgressRecords,
} from "@/lib/api/api";

type ProgressClientOption = {
  clientId: number;
  clientEmail: string;
};

export default function TrainerProgressPage() {
  const [progressRecords, setProgressRecords] = useState<ProgressRecord[]>([]);
  const [trainerClients, setTrainerClients] = useState<TrainerClient[]>([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [clientId, setClientId] = useState("");
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [dietSuggestion, setDietSuggestion] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const activeTrainerClients = trainerClients.filter(
    (client) => client.status === "ACTIVE",
  );

  const progressClients: ProgressClientOption[] = Array.from(
    new Map(
      progressRecords.map((record) => [
        record.clientId,
        {
          clientId: record.clientId,
          clientEmail: record.clientEmail,
        },
      ]),
    ).values(),
  ).sort((firstClient, secondClient) =>
    firstClient.clientEmail.localeCompare(secondClient.clientEmail),
  );

  const filteredProgressRecords = selectedClientId
    ? progressRecords.filter(
        (record) => record.clientId === Number(selectedClientId),
      )
    : [];

  function getToken(): string | null {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage.getItem("authToken");
  }

  async function loadProgressRecords() {
    try {
      const token = getToken();

      if (!token) {
        setError(
          "Sign in as a trainer to see check-ins.",
        );
        return;
      }

      const data = await getTrainerProgressRecords(token);
      setProgressRecords(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Couldn't load check-ins. Refresh to try again.",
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
            setError(
              "Sign in as a trainer to see check-ins.",
            );
          }
          return;
        }

        const [progressData, trainerClientData] = await Promise.all([
          getTrainerProgressRecords(token),
          getTrainerClients(token),
        ]);

        if (isMounted) {
          setProgressRecords(progressData);
          setTrainerClients(trainerClientData);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error
              ? error.message
              : "Couldn't load check-ins. Refresh to try again.",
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

  async function handleCreateProgressRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const token = getToken();

      if (!token) {
        setError(
          "Sign in as a trainer to save check-ins.",
        );
        return;
      }

      const parsedClientId = Number(clientId);
      const parsedWeight = weight ? Number(weight) : undefined;
      const parsedBodyFat = bodyFat ? Number(bodyFat) : undefined;

      if (!parsedClientId || parsedClientId <= 0) {
        setError("Choose which client this check-in is for.");
        return;
      }

      if (parsedWeight !== undefined && parsedWeight <= 0) {
        setError("Enter weight as a number in kg, e.g. 72.5.");
        return;
      }

      if (parsedBodyFat !== undefined && parsedBodyFat <= 0) {
        setError("Enter body fat as a percentage, e.g. 18.");
        return;
      }

      await createTrainerProgressRecord(token, {
        clientId: parsedClientId,
        weight: parsedWeight,
        bodyFat: parsedBodyFat,
        dietSuggestion: dietSuggestion || undefined,
      });

      setClientId("");
      setWeight("");
      setBodyFat("");
      setDietSuggestion("");
      setSelectedClientId(String(parsedClientId));
      setSuccessMessage("Check-in saved.");

      await loadProgressRecords();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Couldn't save the check-in. Refresh and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <PageStatus message="Loading check-ins…" />;
  }

  return (
    <div>
      <PageHeader
        title="Progress"
        description="Record a check-in after a session. Your client sees the numbers and your note on their progress page."
      />

      <div className="mb-6 space-y-3">
        <FormMessage message={successMessage} variant="success" />
        <FormMessage message={error} variant="error" />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[20rem_1fr]">
        <Panel className="lg:sticky lg:top-6">
          <PanelHeader title="New check-in" />
          {activeTrainerClients.length === 0 ? (
            <EmptyState
              title="No active clients"
              description="Add a client before recording their progress."
              action={
                <Link href="/trainer/clients" className={buttonClasses("secondary", "sm")}>
                  Go to clients
                </Link>
              }
            />
          ) : (
            <form onSubmit={handleCreateProgressRecord} className="space-y-4 p-5">
              <Select
                id="clientId"
                label="Client"
                value={clientId}
                onChange={(event) => setClientId(event.target.value)}
              >
                <option value="">Choose a client</option>
                {activeTrainerClients.map((client) => (
                  <option key={client.id} value={client.clientId}>
                    {client.clientUsername} ({client.clientEmail})
                  </option>
                ))}
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  min="0"
                  inputMode="decimal"
                  label="Weight (kg)"
                  value={weight}
                  onChange={(event) => setWeight(event.target.value)}
                />
                <Input
                  id="bodyFat"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  inputMode="decimal"
                  label="Body fat (%)"
                  value={bodyFat}
                  onChange={(event) => setBodyFat(event.target.value)}
                />
              </div>
              <Textarea
                id="dietSuggestion"
                label="Note for your client"
                hint="Optional. Diet tips, form cues, what to work on next."
                rows={4}
                value={dietSuggestion}
                onChange={(event) => setDietSuggestion(event.target.value)}
              />
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? "Saving…" : "Save check-in"}
              </Button>
            </form>
          )}
        </Panel>

        <div className="space-y-8">
          <Panel className="p-5">
            <Select
              id="selectedClientId"
              label="See a client's trend"
              value={selectedClientId}
              onChange={(event) => setSelectedClientId(event.target.value)}
              disabled={progressClients.length === 0}
            >
              <option value="">
                {progressClients.length === 0 ? "No check-ins recorded yet" : "Choose a client"}
              </option>
              {progressClients.map((client) => (
                <option key={client.clientId} value={client.clientId}>
                  {client.clientEmail}
                </option>
              ))}
            </Select>
          </Panel>

          {selectedClientId && filteredProgressRecords.length > 0 && (
            <ProgressCharts records={filteredProgressRecords} />
          )}

          <Panel>
            <PanelHeader
              title={selectedClientId ? "Check-ins for this client" : "All check-ins"}
            />
            {(selectedClientId ? filteredProgressRecords : progressRecords).length === 0 ? (
              <EmptyState
                title="No check-ins yet"
                description="Save your first check-in and it will show up here."
              />
            ) : (
              <ProgressHistory
                records={selectedClientId ? filteredProgressRecords : progressRecords}
                showClient={!selectedClientId}
              />
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
