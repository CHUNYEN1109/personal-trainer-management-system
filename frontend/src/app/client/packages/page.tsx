"use client";

import { useEffect, useState } from "react";
import {
  EmptyState,
  FormMessage,
  PageHeader,
  PageStatus,
  Panel,
  PlateBar,
  StatRow,
} from "@/components/ui";
import { ClientPackage, getClientPackages } from "@/lib/api/api";
import { formatDate } from "@/lib/status";

export default function ClientPackagesPage() {
  const [packages, setPackages] = useState<ClientPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPackages() {
      try {
        const token = localStorage.getItem("authToken");

        if (!token) {
          setError("Sign in as a client to see your packages.");
          return;
        }

        const data = await getClientPackages(token);
        setPackages(data);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Couldn't load your packages. Refresh to try again.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadPackages();
  }, []);

  const totalPurchasedSessions = packages.reduce(
    (total, clientPackage) => total + clientPackage.totalSessions,
    0,
  );

  const totalRemainingSessions = packages.reduce(
    (total, clientPackage) => total + clientPackage.remainingSessions,
    0,
  );

  const usedSessions = totalPurchasedSessions - totalRemainingSessions;

  const activePackages = packages.filter(
    (clientPackage) => clientPackage.remainingSessions > 0,
  ).length;

  return (
    <div>
      <PageHeader
        title="Packages"
        description="Each package is a block of sessions with your trainer. A completed session takes one plate off the oldest package first."
      />

      {isLoading ? (
        <PageStatus message="Loading your packages…" />
      ) : error ? (
        <FormMessage variant="error" message={error} />
      ) : packages.length === 0 ? (
        <Panel>
          <EmptyState
            title="No packages yet"
            description="Your trainer adds a package when you buy a block of sessions. Once it's here you can start booking."
          />
        </Panel>
      ) : (
        <div className="space-y-8">
          <StatRow
            stats={[
              { label: "Sessions bought", value: totalPurchasedSessions },
              { label: "Sessions left", value: totalRemainingSessions },
              { label: "Sessions done", value: usedSessions },
              { label: "Packages with sessions", value: activePackages },
            ]}
          />

          <ul className="space-y-4">
            {packages.map((clientPackage) => {
              const isEmpty = clientPackage.remainingSessions === 0;
              return (
                <Panel as="article" key={clientPackage.id} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="text-[19px] font-semibold">
                        {clientPackage.totalSessions}-session package
                      </h2>
                      <p className="mt-0.5 text-[13px] text-ink-soft">
                        With {clientPackage.trainerEmail}, started {formatDate(clientPackage.createdAt)}
                      </p>
                    </div>
                    <p className="flex items-baseline gap-1.5">
                      <span className="numerals text-[38px] leading-none">
                        {clientPackage.remainingSessions}
                      </span>
                      <span className="text-[14px] text-ink-soft">left</span>
                    </p>
                  </div>
                  <PlateBar
                    total={clientPackage.totalSessions}
                    remaining={clientPackage.remainingSessions}
                    className={`mt-4 ${isEmpty ? "opacity-60" : ""}`}
                  />
                  {isEmpty && (
                    <p className="mt-2 text-[14px] text-ink-soft">
                      All sessions used. Ask your trainer about a new package.
                    </p>
                  )}
                </Panel>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
