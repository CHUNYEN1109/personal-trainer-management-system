"use client";

import { useEffect, useState } from "react";
import {
  ProgressCharts,
  ProgressHistory,
} from "@/components/progress/ProgressCharts";
import {
  EmptyState,
  FormMessage,
  PageHeader,
  PageStatus,
  Panel,
  PanelHeader,
} from "@/components/ui";
import { getClientProgressRecords, ProgressRecord } from "@/lib/api/api";

export default function ClientProgressPage() {
  const [progressRecords, setProgressRecords] = useState<ProgressRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProgressRecords() {
      try {
        const token = localStorage.getItem("authToken");

        if (!token) {
          setError("Sign in as a client to see your progress.");
          return;
        }

        const data = await getClientProgressRecords(token);
        setProgressRecords(data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Couldn't load your progress. Refresh to try again.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadProgressRecords();
  }, []);

  return (
    <div>
      <PageHeader
        title="Progress"
        description="Check-ins your trainer has recorded: weight, body fat and their notes for you."
      />

      {isLoading ? (
        <PageStatus message="Loading your progress…" />
      ) : error ? (
        <FormMessage variant="error" message={error} />
      ) : progressRecords.length === 0 ? (
        <Panel>
          <EmptyState
            title="No check-ins yet"
            description="Your trainer records your weight, body fat and notes after a session. Your trend shows up here."
          />
        </Panel>
      ) : (
        <div className="space-y-8">
          <ProgressCharts records={progressRecords} />
          <Panel>
            <PanelHeader title="All check-ins" />
            <ProgressHistory records={progressRecords} />
          </Panel>
        </div>
      )}
    </div>
  );
}
